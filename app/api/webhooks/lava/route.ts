/**
 * Lava.top Webhook Handler
 *
 * POST /api/webhooks/lava
 *
 * Receives webhook notifications from Lava.top payment gateway.
 * Handles payment success, recurring payments, and subscription cancellations.
 *
 * Security:
 * - Verifies webhook signature
 * - IP whitelist: 158.160.60.174 (configured in Nginx)
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyWebhookSignature,
  parseLavaWebhook,
  calculateSubscriptionEndDate,
} from '@/lib/lava';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    // 1. Get raw body and signature
    const rawBody = await req.text();
    const signature = req.headers.get('x-lava-signature') || '';

    // 2. Verify webhook signature
    if (!verifyWebhookSignature(rawBody, signature)) {
      console.error('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    // 3. Parse webhook payload
    const payload = JSON.parse(rawBody);
    const event = parseLavaWebhook(payload);

    console.log('Received Lava webhook:', {
      event: event.event,
      invoice_id: event.invoice_id,
      status: event.status,
    });

    // 4. Find the invoice in database
    const invoice = await prisma.invoice.findUnique({
      where: { lavaInvoiceId: event.invoice_id },
      include: { user: true },
    });

    if (!invoice) {
      console.error('Invoice not found:', event.invoice_id);
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // 5. Handle different webhook events
    switch (event.event) {
      case 'payment.success':
        await handlePaymentSuccess(event, invoice);
        break;

      case 'subscription.recurring.payment.success':
        await handleRecurringPayment(event, invoice);
        break;

      case 'subscription.cancelled':
        await handleSubscriptionCancelled(event, invoice);
        break;

      default:
        console.log('Unhandled webhook event:', event.event);
    }

    // 6. Return success response
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

/**
 * Handle initial payment success
 */
async function handlePaymentSuccess(event: any, invoice: any) {
  const customFields = event.custom_fields
    ? JSON.parse(event.custom_fields)
    : {};

  // Update invoice status
  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { status: 'success' },
  });

  // Determine subscription plan
  const plan = customFields.plan || 'MONTHLY';
  const tier = 'PREMIUM';
  const subscriptionEndDate = calculateSubscriptionEndDate(plan);

  // Create or update subscription
  const existingSubscription = await prisma.subscription.findFirst({
    where: {
      userId: invoice.userId,
      status: 'active',
    },
  });

  if (existingSubscription) {
    // Update existing subscription
    await prisma.subscription.update({
      where: { id: existingSubscription.id },
      data: {
        tier,
        plan,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: subscriptionEndDate,
        lavaSubscriptionId: event.invoice_id,
        amount: event.amount,
        currency: event.currency,
      },
    });
  } else {
    // Create new subscription
    await prisma.subscription.create({
      data: {
        userId: invoice.userId,
        tier,
        plan,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: subscriptionEndDate,
        lavaSubscriptionId: event.invoice_id,
        amount: event.amount,
        currency: event.currency,
      },
    });
  }

  console.log('Payment success processed for user:', invoice.userId);
}

/**
 * Handle recurring subscription payment
 */
async function handleRecurringPayment(event: any, invoice: any) {
  // Create new invoice record for the recurring payment
  await prisma.invoice.create({
    data: {
      userId: invoice.userId,
      lavaInvoiceId: event.invoice_id,
      type: 'recurring',
      amount: event.amount,
      currency: event.currency,
      status: 'success',
      productType: invoice.productType,
      metadata: {
        originalInvoiceId: invoice.id,
        recurringAt: event.paid_at,
      },
    },
  });

  // Extend subscription period
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: invoice.userId,
      lavaSubscriptionId: invoice.lavaInvoiceId,
    },
  });

  if (subscription) {
    const newEndDate = calculateSubscriptionEndDate(subscription.plan!);

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        currentPeriodStart: new Date(),
        currentPeriodEnd: newEndDate,
        status: 'active',
      },
    });

    console.log('Recurring payment processed for user:', invoice.userId);
  }
}

/**
 * Handle subscription cancellation
 */
async function handleSubscriptionCancelled(event: any, invoice: any) {
  // Update invoice status
  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { status: 'expired' },
  });

  // Cancel subscription
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: invoice.userId,
      lavaSubscriptionId: invoice.lavaInvoiceId,
    },
  });

  if (subscription) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'canceled',
        cancelAtPeriodEnd: true,
      },
    });

    console.log('Subscription cancelled for user:', invoice.userId);
  }
}
