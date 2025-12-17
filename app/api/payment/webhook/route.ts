import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature, handlePaymentSuccess, handlePaymentFailed } from '@/lib/stripe';

/**
 * POST /api/payment/webhook
 * Handle Stripe payment webhooks
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const body = await request.text();

  try {
    const event = verifyWebhookSignature(body, signature);

    if (!event) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        await handlePaymentSuccess(session);
        console.log('✓ Payment completed for session:', session.id);
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object;
        await handlePaymentFailed(session);
        console.log('✗ Payment expired for session:', session.id);
        break;
      }

      case 'charge.failed': {
        const charge = event.data.object;
        console.error('✗ Charge failed:', charge.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

// Configure for Stripe (disable body parsing)
export const config = {
  api: {
    bodyParser: false,
  },
};
