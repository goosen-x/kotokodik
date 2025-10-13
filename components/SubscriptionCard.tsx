/**
 * Subscription Card Component
 *
 * Displays current subscription status and management options.
 * Used in the profile page.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Calendar, CreditCard, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface SubscriptionCardProps {
  subscription: {
    tier: string;
    plan: string | null;
    status: string;
    currentPeriodEnd: Date | null;
    cancelAtPeriodEnd: boolean;
    amount?: string;
    currency?: string;
  } | null;
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancelSubscription = async () => {
    setIsCancelling(true);

    try {
      const response = await fetch('/api/subscription/cancel', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to cancel subscription');
      }

      // Refresh the page to show updated subscription status
      router.refresh();
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      alert('Не удалось отменить подписку. Попробуйте позже.');
    } finally {
      setIsCancelling(false);
    }
  };

  // Free tier
  if (!subscription || subscription.tier === 'FREE') {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Подписка</CardTitle>
            <Badge variant="secondary">Бесплатная</Badge>
          </div>
          <CardDescription>
            У вас бесплатный доступ к уровням 1-3
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Обновитесь до Premium, чтобы получить доступ ко всем уровням и новым функциям.
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full">
            <a href="/pricing">Перейти на Premium</a>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // Premium tier
  const planName = subscription.plan === 'MONTHLY' ? 'Ежемесячная' : 'Годовая';
  const statusColor = subscription.status === 'active' ? 'default' : 'destructive';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Подписка</CardTitle>
          <Badge variant={statusColor}>
            {subscription.status === 'active' ? 'Активна' : subscription.status}
          </Badge>
        </div>
        <CardDescription>
          {planName} подписка Premium
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {subscription.amount && (
          <div className="flex items-center gap-2 text-sm">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span>
              {subscription.amount} {subscription.currency}
              {subscription.plan === 'MONTHLY' ? ' / месяц' : ' / год'}
            </span>
          </div>
        )}

        {subscription.currentPeriodEnd && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              {subscription.cancelAtPeriodEnd ? 'Закончится' : 'Следующее продление'}:{' '}
              {format(new Date(subscription.currentPeriodEnd), 'd MMMM yyyy', {
                locale: ru,
              })}
            </span>
          </div>
        )}

        {subscription.cancelAtPeriodEnd && (
          <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-800 dark:text-yellow-300">
              Ваша подписка будет отменена в конце текущего периода. Доступ к Premium
              функциям сохранится до{' '}
              {format(new Date(subscription.currentPeriodEnd!), 'd MMMM yyyy', {
                locale: ru,
              })}
              .
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex gap-2">
        {!subscription.cancelAtPeriodEnd && (
          <>
            <Button variant="outline" asChild className="flex-1">
              <a href="/pricing">Изменить план</a>
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="flex-1">
                  Отменить
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Отменить подписку?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Подписка будет отменена в конце текущего периода (
                    {subscription.currentPeriodEnd &&
                      format(new Date(subscription.currentPeriodEnd), 'd MMMM yyyy', {
                        locale: ru,
                      })}
                    ). Вы сохраните доступ к Premium функциям до этой даты.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Не отменять</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleCancelSubscription}
                    disabled={isCancelling}
                  >
                    {isCancelling ? 'Отмена...' : 'Подтвердить отмену'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}

        {subscription.cancelAtPeriodEnd && (
          <Button asChild className="w-full">
            <a href="/pricing">Возобновить подписку</a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
