/**
 * Cancel Subscription API Route
 *
 * POST /api/subscription/cancel
 *
 * Cancels the user's subscription at the end of the current billing period.
 * Requires authentication.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    // 2. Find active subscription
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId: session.user.id,
        status: 'active',
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'No active subscription found.' },
        { status: 404 }
      );
    }

    if (subscription.cancelAtPeriodEnd) {
      return NextResponse.json(
        { error: 'Subscription is already scheduled for cancellation.' },
        { status: 400 }
      );
    }

    // 3. Mark subscription for cancellation at period end
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        cancelAtPeriodEnd: true,
      },
    });

    // Note: In a production setup with recurring payments,
    // you would also need to call Lava.top API to cancel the recurring billing.
    // This would typically be done by calling:
    // await lavaClient.subscription.cancel(subscription.lavaSubscriptionId);

    return NextResponse.json({
      success: true,
      message: 'Subscription will be cancelled at the end of the current billing period.',
      currentPeriodEnd: subscription.currentPeriodEnd,
    });
  } catch (error) {
    console.error('Failed to cancel subscription:', error);

    return NextResponse.json(
      { error: 'Failed to cancel subscription. Please try again.' },
      { status: 500 }
    );
  }
}
