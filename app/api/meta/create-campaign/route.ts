import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/config/database';
import User from '@/models/User';
import Campaign from '@/models/Campaign';
import { decryptToken } from '@/lib/encryption';
import { MetaAdsClient } from '@/lib/meta-api';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const {
      businessName,
      location,
      ageMin,
      ageMax,
      interests,
      imageUrl,
      dailyBudget,
    } = body as Record<string, unknown>;

    // Read stored token & default account from MongoDB
    const userEmail = session.user.email || '';
    const user = await User.findOne({ email: userEmail }).select('+metaAccessToken');
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!user.metaAccessToken) {
      return NextResponse.json({ error: 'No Meta credentials found for user' }, { status: 404 });
    }

    // Decrypt access token
    let accessToken: string;
    try {
      accessToken = decryptToken(user.metaAccessToken);
    } catch (err) {
      console.error('Token decryption failed:', err);
      return NextResponse.json({ error: 'Invalid stored credentials' }, { status: 400 });
    }

    const defaultAdAccountId = user.defaultAdAccountId || user.adAccounts?.[0]?.accountId;

    if (!accessToken || !defaultAdAccountId) {
      return NextResponse.json({ error: 'Missing access token or ad account' }, { status: 400 });
    }

    const client = new MetaAdsClient(accessToken, defaultAdAccountId.replace(/^act_/, ''));

    // Create campaign
    const campaignName = `${String(businessName) || 'Campaign'} - ${new Date().toISOString()}`;
    const { id: campaignId } = await client.createCampaign(campaignName, 'LINK_CLICKS');

    // Build simple targeting
    const targeting = {
      geo_locations: { cities: [{ key: location }] },
      age_min: Number(ageMin || 25),
      age_max: Number(ageMax || 45),
      interests: interests || [],
    };

    const adSetName = `${campaignName} - AdSet`;
    const { id: adSetId } = await client.createAdSet(
      adSetName,
      campaignId,
      Number(dailyBudget || 500),
      targeting,
      'LINK_CLICKS'
    );

    // Create creative
    const primaryText = `${String(businessName) || 'Our business'} - Check this out!`;
    const headline = String(businessName) || 'Learn more';
    const description = 'Click to learn more';
    const imageUrlStr = typeof imageUrl === 'string' && imageUrl.length > 0 ? imageUrl : undefined;
    const { id: creativeId } = await client.createCreative(
      `${campaignName}-creative`,
      primaryText,
      headline,
      description,
      imageUrlStr
    );

    // Create ad
    const { id: adId } = await client.createAd(`${campaignName}-ad`, adSetId, creativeId, 'PAUSED');

    // Persist campaign reference to MongoDB Campaign collection
    const campaign = new Campaign({
      userId: user._id,
      metaCampaignId: campaignId,
      name: campaignName,
      status: 'ACTIVE',
      objective: 'LINK_CLICKS',
      budget: Number(dailyBudget || 500),
      targeting,
      metrics: {
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
      },
    });

    await campaign.save();

    return NextResponse.json({ ok: true, campaignId, adSetId, creativeId, adId });
  } catch (err) {
    console.error('create-campaign error', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
