import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/config/database';
import User from '@/models/User';

export async function GET() {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const userEmail = session.user.email || '';
    const user = await User.findOne({ email: userEmail }).lean();
    
    if (!user) {
      return NextResponse.json({ error: 'Not connected' }, { status: 404 });
    }
    
    const adAccounts = (user as Record<string, unknown>)?.adAccounts || [];
    return NextResponse.json({ adAccounts });
  } catch (err) {
    console.error('get-accounts error', err);
    return NextResponse.json({ error: 'Failed to read accounts' }, { status: 500 });
  }
}
