/**
 * Subscription Status API Route
 *
 * GET /api/subscription/status
 *
 * Returns the current user's subscription status.
 * Requires authentication.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    // 2. Get user's active subscription
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId: session.user.id,
        status: { in: ['active', 'trialing'] },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // 3. Return subscription data
    if (!subscription) {
      return NextResponse.json({
        hasActiveSubscription: false,
        tier: 'FREE',
        plan: null,
        status: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
      });
    }

    return NextResponse.json({
      hasActiveSubscription: true,
      tier: subscription.tier,
      plan: subscription.plan,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      amount: subscription.amount?.toString(),
      currency: subscription.currency,
    });
  } catch (error) {
    console.error('Failed to get subscription status:', error);

    return NextResponse.json(
      { error: 'Failed to get subscription status' },
      { status: 500 }
    );
  }
}
