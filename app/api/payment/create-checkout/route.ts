import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { createCheckoutSession } from '@/lib/stripe';

/**
 * POST /api/payment/create-checkout
 * Create Stripe checkout session for campaign payment
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount } = await request.json();

    if (!amount || amount < 100) {
      return NextResponse.json(
        { error: 'Invalid amount (minimum 100 INR)' },
        { status: 400 }
      );
    }

    const checkoutUrl = await createCheckoutSession(amount, session.user.email || '');

    return NextResponse.json({ url: checkoutUrl });
  } catch (error) {
    console.error('Checkout creation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
