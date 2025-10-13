/**
 * Profile Page
 *
 * /profile
 *
 * User profile page showing:
 * - User information
 * - Subscription status
 * - Learning progress
 * - Subscription management
 */

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { Trophy, Code, Clock } from 'lucide-react';

export const metadata = {
  title: 'Профиль',
  description: 'Управление профилем и подпиской',
};

export default async function ProfilePage() {
  // Require authentication
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/api/auth/signin?callbackUrl=/profile');
  }

  // Fetch user's subscription
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: session.user.id,
      status: { in: ['active', 'trialing'] },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Fetch user's progress
  const progress = await prisma.levelProgress.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      levelId: 'asc',
    },
  });

  const completedLevels = progress.filter((p) => p.completed).length;
  const totalAttempts = progress.reduce((sum, p) => sum + p.attempts, 0);
  const totalTimeSpent = progress.reduce((sum, p) => sum + p.timeSpent, 0);

  // Format time spent
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}ч ${minutes}м`;
    }
    return `${minutes}м`;
  };

  // Get initials for avatar fallback
  const getInitials = (name?: string | null) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Профиль</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left column - User info and stats */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Информация о пользователе</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={session.user.image || undefined} />
                  <AvatarFallback className="text-2xl">
                    {getInitials(session.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-semibold">{session.user.name}</h2>
                  <p className="text-muted-foreground">{session.user.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Статистика обучения</CardTitle>
              <CardDescription>
                Ваш прогресс в изучении программирования
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                  <div className="text-2xl font-bold">{completedLevels}</div>
                  <div className="text-sm text-muted-foreground">
                    Уровней пройдено
                  </div>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <Code className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">{totalAttempts}</div>
                  <div className="text-sm text-muted-foreground">
                    Попыток решения
                  </div>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <Clock className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold">
                    {formatTime(totalTimeSpent)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Времени потрачено
                  </div>
                </div>
              </div>

              {progress.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Прогресс по уровням:</h3>
                  <div className="space-y-2">
                    {progress.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 bg-muted rounded"
                      >
                        <span className="font-medium">Уровень {p.levelId}</span>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{p.attempts} попыток</span>
                          {p.completed ? (
                            <span className="text-green-600 font-medium">
                              ✓ Пройден
                            </span>
                          ) : (
                            <span className="text-yellow-600">В процессе</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {progress.length === 0 && (
                <div className="mt-6 text-center text-muted-foreground">
                  <p>Вы еще не начали проходить уровни.</p>
                  <p className="mt-2">
                    <a href="/" className="text-primary hover:underline">
                      Начать обучение
                    </a>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column - Subscription */}
        <div>
          <SubscriptionCard
            subscription={
              subscription
                ? {
                    tier: subscription.tier,
                    plan: subscription.plan,
                    status: subscription.status,
                    currentPeriodEnd: subscription.currentPeriodEnd,
                    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
                    amount: subscription.amount?.toString(),
                    currency: subscription.currency || undefined,
                  }
                : null
            }
          />
        </div>
      </div>
    </div>
  );
}
