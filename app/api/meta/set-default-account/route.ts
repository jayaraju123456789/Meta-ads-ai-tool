import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/config/database';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const { accountId } = await request.json();
    const userEmail = session.user.email || '';
    
    const user = await User.findOneAndUpdate(
      { email: userEmail },
      { defaultAdAccountId: accountId },
      { new: true }
    );
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('set-default-account error', err);
    return NextResponse.json({ error: 'Failed to set default account' }, { status: 500 });
  }
}
