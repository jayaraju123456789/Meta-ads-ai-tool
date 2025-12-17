import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

/**
 * GET /api/meta/callback
 * Handle Meta OAuth callback - exchange code for access token
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await getServerSession();

  if (!session?.user) {
    return NextResponse.redirect(new URL('/api/auth/signin', request.url));
  }

  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const state = searchParams.get('state');

  if (error) {
    const errorDescription = searchParams.get('error_description');
    console.error('Meta OAuth error:', errorDescription);
    return NextResponse.redirect(new URL(`/meta/connect?error=${encodeURIComponent(errorDescription || error)}`, request.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL('/meta/connect?error=No+authorization+code', request.url));
  }

  const metaAppId = process.env.META_APP_ID;
  const metaAppSecret = process.env.META_APP_SECRET;
  const redirectUri = process.env.META_REDIRECT_URI || 'http://localhost:3000/api/meta/callback';

  if (!metaAppId || !metaAppSecret) {
    return NextResponse.redirect(new URL('/meta/connect?error=Meta+configuration+missing', request.url));
  }

  // Exchange code for access token
  const tokenUrl = new URL('https://graph.facebook.com/v20.0/oauth/access_token');
  tokenUrl.searchParams.set('client_id', metaAppId);
  tokenUrl.searchParams.set('client_secret', metaAppSecret);
  tokenUrl.searchParams.set('redirect_uri', redirectUri);
  tokenUrl.searchParams.set('code', code);

  const tokenResponse = await fetch(tokenUrl.toString(), { method: 'GET' });

  if (!tokenResponse.ok) {
    const errorData = await tokenResponse.json();
    console.error('Token exchange failed:', errorData);
    return NextResponse.redirect(new URL(`/meta/connect?error=${encodeURIComponent((errorData as Record<string, unknown>).error_description as string || 'Token exchange failed')}`, request.url));
  }

  const tokenData = await tokenResponse.json();
  const rawToken = (tokenData as Record<string, unknown>).access_token;
  const accessToken = typeof rawToken === 'string' ? rawToken : '';

  if (!accessToken) {
    return NextResponse.redirect(new URL('/meta/connect?error=No+access+token+received', request.url));
  }

  // Verify state param for CSRF protection
  const sessionUserId = ((session.user as unknown) as { id?: string; email?: string }).id || session.user.email || session.user.name;
  if (state && String(state) !== String(sessionUserId)) {
    console.warn('OAuth state mismatch', { state, sessionUserId });
    return NextResponse.redirect(new URL('/meta/connect?error=invalid_state', request.url));
  }

  // Fetch user's ad accounts from Meta Graph API
  async function fetchAdAccounts(token: string) {
    try {
      const accountsUrl = new URL('https://graph.facebook.com/v20.0/me/adaccounts');
      accountsUrl.searchParams.set('access_token', token);
      const accountsResp = await fetch(accountsUrl.toString(), { method: 'GET' });
      if (!accountsResp.ok) {
        console.warn('Could not fetch ad accounts from Meta (non-fatal)');
        return [] as Array<Record<string, unknown>>;
      }
      const accountsData = await accountsResp.json();
      return accountsData?.data || [];
    } catch (err) {
      console.warn('Error fetching ad accounts:', err);
      return [] as Array<Record<string, unknown>>;
    }
  }

  const adAccounts = await fetchAdAccounts(accessToken);

    // Delegate validation and persistence to centralized server endpoint (/api/meta/save-token)
    try {
      if (!adAccounts || adAccounts.length === 0) {
        return NextResponse.redirect(new URL('/meta/connect?error=no_ad_accounts', request.url));
      }

      // prefer account_id field if available, otherwise use id
      const firstAcc = adAccounts[0];
      const chosenAccountId = String(firstAcc.account_id || firstAcc.id || '');

      const saveUrl = new URL('/api/meta/save-token', request.url).toString();
      const saveResp = await fetch(saveUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, accountId: chosenAccountId }),
      });

      const saveData = await saveResp.json().catch(() => ({}));
      if (!saveResp.ok || !saveData?.ok) {
        const errMsg = saveData?.error || 'Failed to validate and save token';
        console.error('save-token failed', saveData);
        return NextResponse.redirect(new URL(`/meta/connect?error=${encodeURIComponent(errMsg)}`, request.url));
      }

      // Successful: redirect to select account or dashboard
      return NextResponse.redirect(new URL('/meta/select-account', request.url));
    } catch (err) {
      console.error('Error delegating save-token:', err);
      return NextResponse.redirect(new URL(`/meta/connect?error=${encodeURIComponent('Callback processing failed')}`, request.url));
    }
}
