import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';
import Google from 'next-auth/providers/google';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  pages: { signIn: '/login' },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      // Attach subscription status to session
      const subscription = await prisma.subscription.findFirst({
        where: {
          userId: user.id,
          status: 'active',
        },
      });

      session.user.id = user.id;
      session.user.subscription = subscription
        ? {
            tier: subscription.tier,
            status: subscription.status,
            expiresAt: subscription.currentPeriodEnd,
          }
        : null;

      return session;
    },
  },
  session: {
    strategy: 'database', // More secure for premium content
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
});
