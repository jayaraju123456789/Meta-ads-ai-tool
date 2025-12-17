import Stripe from 'stripe';
import { connectDB } from '@/config/database';
import User from '@/models/User';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

// Payment model (simple schema for recording payments)
import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  userId: mongoose.Types.ObjectId;
  sessionId: string;
  amount: number;
  metadata: Record<string, unknown>;
  status: 'success' | 'failed';
  createdAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    metadata: {
      type: Object,
      default: {},
    },
    status: {
      type: String,
      enum: ['success', 'failed'],
      default: 'success',
    },
  },
  { timestamps: true }
);

const Payment = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export { stripe, Payment };

/**
 * Create Stripe checkout session for campaign payment
 */
export async function createCheckoutSession(
  amount: number, // Amount in INR
  userId: string,
  campaignData?: Record<string, unknown>
): Promise<string> {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: 'Meta Ads Campaign Launch',
              description: `Launch your AI-powered ad campaign on Facebook & Instagram`,
            },
            unit_amount: amount * 100, // Convert to paise
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/payment`,
      customer_email: campaignData?.userEmail as string | undefined,
      metadata: {
        userId,
        ...campaignData,
      },
    });

    return session.url || '';
  } catch (error) {
    console.error('Stripe session creation error:', error);
    throw error;
  }
}

/**
 * Verify Stripe webhook signature
 */
export function verifyWebhookSignature(
  body: string,
  signature: string
): Stripe.Event | null {
  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
    return event;
  } catch (error) {
    console.error('Webhook verification error:', error);
    return null;
  }
}

/**
 * Handle successful payment event
 */
export async function handlePaymentSuccess(session: Stripe.Checkout.Session): Promise<void> {
  const { metadata, id, amount_total } = session;

  console.log('Payment successful:', {
    sessionId: id,
    userId: metadata?.userId,
    amount: amount_total ? amount_total / 100 : 0, // Convert from paise to INR
  });

  try {
    await connectDB();

    const userId = metadata?.userId || metadata?.userEmail || 'unknown_user';
    const user = await User.findOne({ email: userId });

    if (user) {
      // Record payment in MongoDB
      const payment = new Payment({
        userId: user._id,
        sessionId: id,
        amount: amount_total ? amount_total / 100 : 0,
        metadata: metadata || {},
        status: 'success',
      });

      await payment.save();

      // Mark user as paid
      user.paid = true;
      user.lastPayment = {
        sessionId: id,
        amount: amount_total ? amount_total / 100 : 0,
        at: new Date(),
      };
      await user.save();

      console.log('✓ Payment recorded and user unlocked in MongoDB for', userId);
    } else {
      console.warn('User not found for payment:', userId);
    }
  } catch (err) {
    console.error('Error updating MongoDB after payment:', err);
  }
}

/**
 * Handle failed payment event
 */
export async function handlePaymentFailed(session: Stripe.Checkout.Session): Promise<void> {
  const { metadata, id } = session;

  console.error('Payment failed:', {
    sessionId: id,
    userId: metadata?.userId,
  });

  try {
    await connectDB();

    const userId = metadata?.userId || metadata?.userEmail || 'unknown_user';
    const user = await User.findOne({ email: userId });

    if (user) {
      const payment = new Payment({
        userId: user._id,
        sessionId: id,
        amount: 0,
        metadata: metadata || {},
        status: 'failed',
      });

      await payment.save();

      console.log('✓ Failed payment recorded in MongoDB for', userId);
    } else {
      console.warn('User not found for failed payment:', userId);
    }
  } catch (err) {
    console.error('Error recording failed payment:', err);
  }
}
