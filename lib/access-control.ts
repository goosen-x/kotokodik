import { prisma } from '@/lib/prisma';
import { getLevelById } from '@/lib/levels';

/**
 * Free levels (1-3) accessible to everyone
 * Premium levels (4+) require authentication + active subscription
 */
const FREE_LEVEL_IDS = [1, 2, 3];

export interface AccessCheckResult {
  allowed: boolean;
  reason?: 'auth_required' | 'subscription_required' | 'level_not_found';
}

/**
 * Check if user has access to a specific level
 * @param levelId - Level ID to check
 * @param userId - User ID (optional for free levels)
 * @returns Access check result
 */
export async function validateLevelAccess({
  levelId,
  userId,
}: {
  levelId: number;
  userId?: string;
}): Promise<AccessCheckResult> {
  // Get level metadata
  const level = getLevelById(levelId);

  if (!level) {
    return { allowed: false, reason: 'level_not_found' };
  }

  // Free levels accessible to everyone
  if (level.tier === 'free' || FREE_LEVEL_IDS.includes(levelId)) {
    return { allowed: true };
  }

  // Premium levels require authentication
  if (!userId) {
    return { allowed: false, reason: 'auth_required' };
  }

  // Check subscription status from database (don't trust session)
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: 'active',
      currentPeriodEnd: { gt: new Date() }, // Not expired
    },
  });

  if (!subscription) {
    return { allowed: false, reason: 'subscription_required' };
  }

  return { allowed: true };
}

/**
 * Helper to check if level is premium
 */
export function isPremiumLevel(levelId: number): boolean {
  const level = getLevelById(levelId);
  return level ? level.tier === 'premium' : false;
}

/**
 * Get all accessible level IDs for a user
 */
export async function getAccessibleLevels(userId?: string): Promise<number[]> {
  if (!userId) {
    // Anonymous users: only free levels
    return FREE_LEVEL_IDS;
  }

  // Check if user has active subscription
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: 'active',
      currentPeriodEnd: { gt: new Date() },
    },
  });

  if (subscription) {
    // Premium users: all levels
    // In the future, return dynamic list from database
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // Example
  }

  // Free users: only free levels
  return FREE_LEVEL_IDS;
}
