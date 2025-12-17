import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

/**
 * GET /api/meta/oauth
 * Redirect to Meta OAuth dialog for user to grant ads_management permissions
 */
export async function GET(): Promise<NextResponse> {
  try {
    const session = await getServerSession();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const metaAppId = process.env.META_APP_ID;
    const redirectUri = process.env.META_REDIRECT_URI || 'http://localhost:3000/api/meta/callback';

    if (!metaAppId) {
      return NextResponse.json(
        { error: 'Meta App ID not configured' },
        { status: 500 }
      );
    }

    const scope = [
      'ads_management', // Manage campaigns
      'ads_read', // Read campaign data
      'pages_show_list', // Access pages
      'business_management', // Access business accounts
    ].join(',');

    const oauthUrl = new URL('https://www.facebook.com/v20.0/dialog/oauth');
    oauthUrl.searchParams.set('client_id', metaAppId);
    oauthUrl.searchParams.set('redirect_uri', redirectUri);
    oauthUrl.searchParams.set('scope', scope);
    oauthUrl.searchParams.set('response_type', 'code');
  // Use a stable identifier for state protection. NextAuth session.user may not contain id by default,
  // fall back to email when id is not available.
  // If NextAuth user object contains a stable `id`, use it; otherwise fall back to email.
  const stateValue = ((session.user as unknown) as { id?: string; email?: string }).id || session.user.email || 'state';
  oauthUrl.searchParams.set('state', String(stateValue));

    return NextResponse.redirect(oauthUrl.toString());
  } catch (error) {
    console.error('Meta OAuth redirect error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'OAuth redirect failed' },
      { status: 500 }
    );
  }
}
