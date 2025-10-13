import 'next-auth';
import type { SubscriptionTier, SubscriptionStatus } from './generated/prisma';

// Extend NextAuth types to include our custom fields
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      subscription?: {
        tier: SubscriptionTier;
        status: SubscriptionStatus;
        expiresAt: Date;
      } | null;
    };
  }

  interface User {
    id: string;
    stripeCustomerId?: string | null;
  }
}
