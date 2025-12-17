import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ campaignId: string }> }
) {
  const { campaignId } = await params;
  try {
    const session = await getServerSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accessToken = ((session as unknown) as { metaAccessToken: string }).metaAccessToken;
    const body = await req.json();
    const { action, budget } = body as { action: string; budget?: number };

    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    interface UpdateData {
      status?: string;
      daily_budget?: number;
    }
    let updateData: UpdateData = {};

    if (action === 'pause') {
      updateData = { status: 'PAUSED' };
    } else if (action === 'resume') {
      updateData = { status: 'ACTIVE' };
    } else if (action === 'update_budget') {
      if (!budget) {
        return NextResponse.json({ error: 'Budget is required' }, { status: 400 });
      }
      updateData = { daily_budget: budget };
    }

    const response = await fetch(
      `https://graph.instagram.com/v18.0/${campaignId}?access_token=${accessToken}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      }
    );

    if (!response.ok) {
      throw new Error(`Meta API error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error updating campaign:', error);
    return NextResponse.json(
      { error: 'Failed to update campaign' },
      { status: 500 }
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ campaignId: string }> }
) {
  const { campaignId } = await params;
  try {
    const session = await getServerSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accessToken = ((session as unknown) as { metaAccessToken: string }).metaAccessToken;

    const response = await fetch(
      `https://graph.instagram.com/v18.0/${campaignId}/insights?fields=impressions,clicks,spend,actions,cpc,cpm&date_preset=last_30d&access_token=${accessToken}`
    );

    if (!response.ok) {
      throw new Error(`Meta API error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching campaign insights:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaign insights' },
      { status: 500 }
    );
  }
}
