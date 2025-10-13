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
import { createSubscriptionInvoice, SubscriptionPlanType } from '@/lib/lava';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Request validation schema
const createInvoiceSchema = z.object({
  plan: z.enum(['MONTHLY', 'YEARLY']),
});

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

    // 2. Parse and validate request body
    const body = await req.json();
    const validation = createInvoiceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { plan } = validation.data;

    // 3. Check if user already has an active subscription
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

    // 4. Create invoice with Lava.top
    const baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000';
    const invoice = await createSubscriptionInvoice({
      userId: session.user.id,
      userEmail: session.user.email,
      plan: plan as SubscriptionPlanType,
      successUrl: `${baseUrl}/profile?payment=success`,
      failUrl: `${baseUrl}/pricing?payment=failed`,
    });

    // 5. Save invoice to database
    await prisma.invoice.create({
      data: {
        userId: session.user.id,
        lavaInvoiceId: invoice.id,
        type: 'payment',
        amount: invoice.sum,
        currency: 'RUB',
        status: 'pending',
        productType: plan === 'MONTHLY' ? 'MONTHLY_SUBSCRIPTION' : 'YEARLY_SUBSCRIPTION',
        metadata: {
          orderId: invoice.order_id,
          plan,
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
