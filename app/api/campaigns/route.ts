import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accessToken = (session as any).metaAccessToken;
    const adAccountId = (session as any).adAccountId;

    if (!accessToken || !adAccountId) {
      return NextResponse.json(
        { error: 'Meta Ads credentials not found in session' },
        { status: 400 }
      );
    }

    const response = await fetch(
      `https://graph.instagram.com/v18.0/act_${adAccountId}/campaigns?fields=id,name,status,daily_budget,lifetime_budget&access_token=${accessToken}`
    );

    if (!response.ok) {
      throw new Error(`Meta API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Fetch insights for each campaign
    const campaignsWithInsights = await Promise.all(
      data.data.map(async (campaign: any) => {
        const insightsResponse = await fetch(
          `https://graph.instagram.com/v18.0/${campaign.id}/insights?fields=impressions,clicks,spend,actions&date_preset=last_30d&access_token=${accessToken}`
        );

        let insights = {
          impressions: 0,
          clicks: 0,
          spend: 0,
          actions: [],
        };

        if (insightsResponse.ok) {
          const insightsData = await insightsResponse.json();
          if (insightsData.data && insightsData.data.length > 0) {
            insights = insightsData.data[0];
          }
        }

        return {
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          budget: campaign.daily_budget || campaign.lifetime_budget || 0,
          spent: insights.spend || 0,
          impressions: insights.impressions || 0,
          clicks: insights.clicks || 0,
          conversions:
            (insights.actions?.find((a: any) => a.action_type === 'purchase') as any)
              ?.value || 0,
        };
      })
    );

    return NextResponse.json({ campaigns: campaignsWithInsights });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}
