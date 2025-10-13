/**
 * Pricing Page
 *
 * /pricing
 *
 * Displays subscription pricing plans for Котокод.
 * Shows FREE tier features and PREMIUM subscription options.
 */

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Тарифы',
  description: 'Выберите подходящий план подписки для обучения программированию',
};

async function PricingPageClient({ userId }: { userId?: string }) {
  // Check if user has active subscription
  let hasActiveSubscription = false;

  if (userId) {
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: 'active',
      },
    });

    hasActiveSubscription = !!subscription;
  }

  const handleSubscribe = async (plan: 'MONTHLY' | 'YEARLY') => {
    'use server';

    if (!userId) {
      redirect('/api/auth/signin?callbackUrl=/pricing');
    }

    // This will be handled by client-side JavaScript
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Выберите свой план</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Начните с бесплатных уровней или получите полный доступ с Premium подпиской
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* FREE Plan */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl">Бесплатно</CardTitle>
            <CardDescription>Попробуйте базовые уровни</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold">
              0₽
              <span className="text-base font-normal text-muted-foreground">/всегда</span>
            </div>

            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Уровни 1-3 (основы программирования)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Интерактивное обучение с котиком</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Сохранение прогресса</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" variant="outline" asChild>
              <Link href="/">Начать бесплатно</Link>
            </Button>
          </CardFooter>
        </Card>

        {/* MONTHLY Plan */}
        <Card className="border-2 border-primary relative">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
            Популярный
          </div>
          <CardHeader>
            <CardTitle className="text-2xl">На 1 месяц</CardTitle>
            <CardDescription>Доступ на 30 дней</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold">
              299₽
              <span className="text-base font-normal text-muted-foreground"> за месяц</span>
            </div>

            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="font-medium">Всё из бесплатного плана</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Доступ ко всем уровням (4+)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Продвинутые концепции JS</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Новые уровни каждый месяц</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Единоразовая оплата</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            {hasActiveSubscription ? (
              <Button className="w-full" disabled>
                Текущий план
              </Button>
            ) : (
              <form action="/api/checkout/create-invoice" method="POST" className="w-full">
                <input type="hidden" name="plan" value="MONTHLY" />
                <Button type="submit" className="w-full">
                  Оформить подписку
                </Button>
              </form>
            )}
          </CardFooter>
        </Card>

        {/* YEARLY Plan */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl">На 12 месяцев</CardTitle>
            <CardDescription>Лучшее предложение</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold">
              2990₽
              <span className="text-base font-normal text-muted-foreground"> за год</span>
            </div>

            <div className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 px-3 py-1 rounded text-sm font-medium inline-block">
              Экономия 600₽
            </div>

            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="font-medium">Всё из месячного плана</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>12 месяцев доступа</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Экономия 16%</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span>Единоразовая оплата</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            {hasActiveSubscription ? (
              <Button className="w-full" disabled>
                Текущий план
              </Button>
            ) : (
              <form action="/api/checkout/create-invoice" method="POST" className="w-full">
                <input type="hidden" name="plan" value="YEARLY" />
                <Button type="submit" className="w-full" variant="outline">
                  Оформить подписку
                </Button>
              </form>
            )}
          </CardFooter>
        </Card>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-6">Часто задаваемые вопросы</h2>
        <div className="max-w-3xl mx-auto space-y-6 text-left">
          <div>
            <h3 className="font-semibold mb-2">Нужно ли продлевать доступ?</h3>
            <p className="text-muted-foreground">
              Доступ предоставляется единоразово на выбранный период (1 или 12 месяцев).
              По истечении срока вы можете снова приобрести доступ на нужный период.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Какие способы оплаты доступны?</h3>
            <p className="text-muted-foreground">
              Мы принимаем банковские карты (Visa, Mastercard, МИР), СБП и другие способы
              через платежную систему Lava.top.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Для какого возраста подходит курс?</h3>
            <p className="text-muted-foreground">
              Котокод разработан для детей 5-7 лет, которые хотят научиться программированию
              вместе с родителями.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function PricingPage() {
  const session = await auth();

  return <PricingPageClient userId={session?.user?.id} />;
}
