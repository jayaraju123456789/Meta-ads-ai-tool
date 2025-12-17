import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/config/database';
import User from '@/models/User';
import { encryptToken } from '@/lib/encryption';

/**
 * POST /api/meta/save-token
 * Body: { accessToken: string, accountId: string }
 * Server-side: validate token (debug_token + ad account probe) and persist to MongoDB with encryption
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await getServerSession();

  if (!session?.user) {
    return NextResponse.json({ ok: false, error: 'Not authenticated' }, { status: 401 });
  }

  const body = await request.json();
  const accessToken = String(body?.accessToken || '');
  const accountId = String(body?.accountId || '');

  if (!accessToken || !accountId) {
    return NextResponse.json({ ok: false, error: 'Missing accessToken or accountId' }, { status: 400 });
  }

  const apiVersion = 'v20.0';
  const metaAppId = process.env.META_APP_ID;
  const metaAppSecret = process.env.META_APP_SECRET;

  async function runDebugToken(token: string) {
    if (!metaAppId || !metaAppSecret) return null;
    try {
      const debugUrl = new URL(`https://graph.facebook.com/${apiVersion}/debug_token`);
      debugUrl.searchParams.set('input_token', token);
      debugUrl.searchParams.set('access_token', `${metaAppId}|${metaAppSecret}`);
      const debugResp = await fetch(debugUrl.toString(), { method: 'GET' });
      const data = await debugResp.json();
      if (!debugResp.ok || !data?.data?.is_valid) return { ok: false, data };
      return { ok: true, data };
    } catch (err) {
      console.warn('debug_token_check failed', err);
      return null;
    }
  }

  try {
    await connectDB();

    const debugResult = await runDebugToken(accessToken);
    if (debugResult?.ok === false) {
      return NextResponse.json({ ok: false, error: 'Token invalid', details: debugResult.data }, { status: 400 });
    }

    // Probe ad account
    const probeUrl = new URL(`https://graph.facebook.com/${apiVersion}/act_${accountId}`);
    probeUrl.searchParams.set('fields', 'account_id,name');
    probeUrl.searchParams.set('access_token', accessToken);

    const probeResp = await fetch(probeUrl.toString(), { method: 'GET' });
    const probeData = await probeResp.json();
    if (!probeResp.ok) {
      return NextResponse.json({ ok: false, error: 'Ad account validation failed', details: probeData }, { status: 400 });
    }

    // Save to MongoDB with encrypted token
    const userEmail = session.user.email || '';
    let user = await User.findOne({ email: userEmail });

    if (!user) {
      user = new User({
        email: userEmail,
        name: session.user.name || '',
      });
    }

    // Encrypt token before storing
    user.metaAccessToken = encryptToken(accessToken);

    // Add or update ad account
    const newAccount = {
      accountId: probeData?.account_id || accountId,
      name: probeData?.name || '',
      connectedAt: new Date(),
    };

    const existingAccountIndex = user.adAccounts.findIndex(
      (acc: { accountId: string }) => acc.accountId === newAccount.accountId
    );

    if (existingAccountIndex >= 0) {
      user.adAccounts[existingAccountIndex] = newAccount;
    } else {
      user.adAccounts.push(newAccount);
    }

    // Set as default if first account
    if (!user.defaultAdAccountId) {
      user.defaultAdAccountId = newAccount.accountId;
    }

    await user.save();

    return NextResponse.json({ ok: true, message: 'Token validated and saved', account: newAccount });
  } catch (error) {
    console.error('save-token error', error);
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
