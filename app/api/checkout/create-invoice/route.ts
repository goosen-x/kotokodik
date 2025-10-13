/**
 * Create Invoice API Route
 *
 * POST /api/checkout/create-invoice
 *
 * Creates a Lava.top payment invoice for subscription purchase.
 * Requires authentication.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createPaymentInvoice, PRODUCT_CONFIG } from '@/lib/lava';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await auth();

    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    // 2. Check if user already has an active subscription
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        userId: session.user.id,
        status: 'active',
      },
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'You already have an active subscription.' },
        { status: 400 }
      );
    }

    // 3. Create invoice with Lava.top
    const baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000';
    const invoice = await createPaymentInvoice({
      userId: session.user.id,
      userEmail: session.user.email,
      successUrl: `${baseUrl}/profile?payment=success`,
      failUrl: `${baseUrl}/pricing?payment=failed`,
    });

    // 4. Save invoice to database
    await prisma.invoice.create({
      data: {
        userId: session.user.id,
        lavaInvoiceId: invoice.id,
        type: 'payment',
        amount: invoice.sum,
        currency: PRODUCT_CONFIG.currency,
        status: 'pending',
        productType: 'YEARLY_SUBSCRIPTION', // 1 year of access
        metadata: {
          orderId: invoice.order_id,
          product: PRODUCT_CONFIG.name,
        },
      },
    });

    // 6. Return invoice URL for redirect
    return NextResponse.json({
      success: true,
      invoiceUrl: invoice.url,
      invoiceId: invoice.id,
    });
  } catch (error) {
    console.error('Failed to create invoice:', error);

    return NextResponse.json(
      { error: 'Failed to create payment invoice. Please try again.' },
      { status: 500 }
    );
  }
}
