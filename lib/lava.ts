/**
 * Lava.top Payment Gateway SDK Wrapper
 *
 * This module provides a typed interface for interacting with Lava.top payment gateway.
 * Lava.top is used for processing subscription payments for Котокод (Kotocode).
 *
 * Documentation: https://dev.lava.top/
 */

import { LavaClient } from 'lava-top-sdk';

// Validate required environment variables
const LAVA_API_KEY = process.env.LAVA_API_KEY;
const LAVA_SHOP_ID = process.env.LAVA_SHOP_ID;
const LAVA_WEBHOOK_SECRET = process.env.LAVA_WEBHOOK_SECRET;
const LAVA_MONTHLY_PRODUCT_ID = process.env.LAVA_MONTHLY_PRODUCT_ID;
const LAVA_YEARLY_PRODUCT_ID = process.env.LAVA_YEARLY_PRODUCT_ID;

if (!LAVA_API_KEY || !LAVA_SHOP_ID) {
  console.warn('Lava.top credentials not configured. Payment functionality will not work.');
}

// Initialize Lava SDK client
export const lavaClient = LAVA_API_KEY && LAVA_WEBHOOK_SECRET
  ? new LavaClient({
      apiKey: LAVA_API_KEY,
      webhookSecretKey: LAVA_WEBHOOK_SECRET,
    })
  : null;

/**
 * Subscription plan configuration
 */
export const SUBSCRIPTION_PLANS = {
  MONTHLY: {
    productId: LAVA_MONTHLY_PRODUCT_ID || '',
    amount: 299,
    currency: 'RUB',
    name: 'Ежемесячная подписка',
    description: 'Доступ ко всем уровням на 1 месяц',
    interval: 'month' as const,
  },
  YEARLY: {
    productId: LAVA_YEARLY_PRODUCT_ID || '',
    amount: 2990,
    currency: 'RUB',
    name: 'Годовая подписка',
    description: 'Доступ ко всем уровням на 1 год (экономия 600₽)',
    interval: 'year' as const,
  },
} as const;

export type SubscriptionPlanType = keyof typeof SUBSCRIPTION_PLANS;

/**
 * Create a payment invoice for subscription
 */
export async function createSubscriptionInvoice(params: {
  userId: string;
  userEmail: string;
  plan: SubscriptionPlanType;
  successUrl: string;
  failUrl: string;
}) {
  if (!lavaClient) {
    throw new Error('Lava.top client not initialized');
  }

  const planConfig = SUBSCRIPTION_PLANS[params.plan];

  try {
    // Use createOneTimePayment for single payments
    const invoice = await lavaClient.createOneTimePayment(
      params.userEmail,
      planConfig.productId,
      'RUB' as any // Currency enum from SDK
    );

    return {
      id: invoice.id,
      url: invoice.paymentUrl || '',
      order_id: invoice.id,
      sum: planConfig.amount,
    };
  } catch (error) {
    console.error('Failed to create Lava invoice:', error);
    throw error;
  }
}

/**
 * Verify webhook signature
 *
 * Lava.top sends a signature in webhook requests to verify authenticity.
 * This function validates the signature against the webhook secret.
 */
export function verifyWebhookSignature(payload: string, signature: string): boolean {
  if (!LAVA_WEBHOOK_SECRET) {
    console.error('LAVA_WEBHOOK_SECRET not configured');
    return false;
  }

  try {
    // Use dynamic import for Node.js crypto module
    const crypto = eval('require')('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', LAVA_WEBHOOK_SECRET)
      .update(payload)
      .digest('hex');

    return signature === expectedSignature;
  } catch (error) {
    console.error('Failed to verify webhook signature:', error);
    return false;
  }
}

/**
 * Get invoice status
 */
export async function getInvoiceStatus(invoiceId: string) {
  if (!lavaClient) {
    throw new Error('Lava.top client not initialized');
  }

  try {
    const invoice = await lavaClient.getInvoices(invoiceId);
    return invoice;
  } catch (error) {
    console.error('Failed to get invoice status:', error);
    throw error;
  }
}

/**
 * Webhook event types from Lava.top
 */
export type LavaWebhookEvent = {
  event: 'payment.success' | 'subscription.recurring.payment.success' | 'subscription.cancelled';
  invoice_id: string;
  order_id: string;
  status: 'success' | 'fail' | 'pending' | 'expired';
  amount: number;
  currency: string;
  custom_fields?: string;
  created_at: string;
  paid_at?: string;
};

/**
 * Parse Lava.top webhook payload
 */
export function parseLavaWebhook(payload: any): LavaWebhookEvent {
  return {
    event: payload.event,
    invoice_id: payload.invoice_id,
    order_id: payload.order_id,
    status: payload.status,
    amount: parseFloat(payload.amount),
    currency: payload.currency,
    custom_fields: payload.custom_fields,
    created_at: payload.created_at,
    paid_at: payload.paid_at,
  };
}

/**
 * Calculate subscription end date based on plan
 */
export function calculateSubscriptionEndDate(plan: SubscriptionPlanType): Date {
  const now = new Date();

  if (plan === 'MONTHLY') {
    now.setMonth(now.getMonth() + 1);
  } else {
    now.setFullYear(now.getFullYear() + 1);
  }

  return now;
}
