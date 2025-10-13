/**
 * Subscription Card Component
 *
 * Displays current subscription status and management options.
 * Used in the profile page.
 */

'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
    amount?: string;
    currency?: string;
  } | null;
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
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
  const planName = subscription.plan === 'MONTHLY' ? 'На 1 месяц' : 'На 12 месяцев';
  const statusColor = subscription.status === 'active' ? 'default' : 'destructive';

  // Check if subscription is expiring soon (within 7 days)
  const isExpiringSoon = subscription.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000
    : false;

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
          Premium доступ ({planName})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {subscription.amount && (
          <div className="flex items-center gap-2 text-sm">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span>
              Оплачено: {subscription.amount} {subscription.currency}
            </span>
          </div>
        )}

        {subscription.currentPeriodEnd && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              Доступ до:{' '}
              {format(new Date(subscription.currentPeriodEnd), 'd MMMM yyyy', {
                locale: ru,
              })}
            </span>
          </div>
        )}

        {isExpiringSoon && (
          <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-800 dark:text-yellow-300">
              Ваш доступ скоро закончится. Продлите подписку, чтобы не потерять доступ к Premium функциям.
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <a href="/pricing">
            {isExpiringSoon ? 'Продлить доступ' : 'Изменить план'}
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
