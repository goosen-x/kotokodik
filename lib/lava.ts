/**
 * Lava.top Payment Gateway SDK Wrapper
 *
 * This module provides a typed interface for interacting with Lava.top payment gateway.
 * Lava.top is used for processing subscription payments for Котокод (Kotocode).
 *
 * Documentation: https://dev.lava.top/
 */

import { LavaClient, Currency, Periodicity } from 'lava-top-sdk';

// Validate required environment variables
const LAVA_API_KEY = process.env.LAVA_API_KEY;
const LAVA_WEBHOOK_SECRET = process.env.LAVA_WEBHOOK_SECRET;
const LAVA_PRODUCT_ID = process.env.LAVA_PRODUCT_ID;

if (!LAVA_API_KEY) {
  console.warn('Lava.top API key not configured. Payment functionality will not work.');
}

if (!LAVA_PRODUCT_ID) {
  console.warn('Lava.top product ID not configured. Payment functionality will not work.');
}

// Initialize Lava SDK client
export const lavaClient = LAVA_API_KEY && LAVA_WEBHOOK_SECRET
  ? new LavaClient({
      apiKey: LAVA_API_KEY,
      webhookSecretKey: LAVA_WEBHOOK_SECRET,
    })
  : null;

/**
 * Product configuration
 * Note: LAVA_PRODUCT_ID should be the Offer ID, not the Product ID
 */
export const PRODUCT_CONFIG = {
  offerId: LAVA_PRODUCT_ID || '', // This is actually Offer ID from Lava.top
  amount: 400,
  currency: 'RUB',
  name: 'Котокод - образование для детей',
  description: 'Полный доступ ко всем уровням игры',
} as const;

/**
 * Create a payment invoice
 */
export async function createPaymentInvoice(params: {
  userId: string;
  userEmail: string;
  successUrl?: string;
  failUrl?: string;
}) {
  if (!lavaClient) {
    throw new Error('Lava.top client not initialized');
  }

  try {
    console.log('Creating Lava invoice with params:', {
      email: params.userEmail,
      offerId: PRODUCT_CONFIG.offerId,
      currency: Currency.RUB,
      periodicity: Periodicity.ONE_TIME,
    });

    // Use createInvoice with ONE_TIME periodicity for single payments
    const invoice = await lavaClient.createInvoice(
      params.userEmail,
      PRODUCT_CONFIG.offerId,
      Currency.RUB,
      Periodicity.ONE_TIME
    );

    return {
      id: invoice.id,
      url: invoice.paymentUrl || '',
      order_id: invoice.id,
      sum: PRODUCT_CONFIG.amount,
    };
  } catch (error) {
    console.error('Failed to create Lava invoice:', error);
    throw error;
  }
}

// Legacy alias for backward compatibility
export const createSubscriptionInvoice = createPaymentInvoice;

/**
 * Verify webhook API key
 *
 * Lava.top sends API key in X-Api-Key header for authentication.
 * This function validates the key against the webhook secret.
 */
export function verifyWebhookApiKey(apiKey: string): boolean {
  if (!LAVA_WEBHOOK_SECRET) {
    console.error('LAVA_WEBHOOK_SECRET not configured');
    return false;
  }

  return apiKey === LAVA_WEBHOOK_SECRET;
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
 * Calculate subscription end date
 * By default gives 1 year of access
 */
export function calculateSubscriptionEndDate(): Date {
  const now = new Date();
  now.setFullYear(now.getFullYear() + 1);
  return now;
}
