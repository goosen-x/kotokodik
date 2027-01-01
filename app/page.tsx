import Link from 'next/link';
import { calculatorConfigs } from '@/lib/calculator-configs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calculator } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="text-center mb-12">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4">
            Онлайн калькуляторы
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Бесплатные инструменты для быстрых расчетов. Все калькуляторы работают онлайн без регистрации.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {calculatorConfigs.map((calculator) => (
            <Link key={calculator.slug} href={`/${calculator.slug}`}>
              <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <Calculator className="h-6 w-6 text-primary" />
                    <CardTitle className="text-xl">{calculator.title}</CardTitle>
                  </div>
                  <CardDescription>{calculator.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="h-auto w-full whitespace-normal">
                    Перейти к калькулятору →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-6">О проекте</h2>
          <p className="text-muted-foreground max-w-3xl mx-auto text-lg">
            Этот сайт предоставляет коллекцию бесплатных онлайн-калькуляторов для различных расчетов. 
            Все инструменты работают прямо в браузере, не требуют установки и полностью бесплатны.
          </p>
        </div>
      </div>
    </div>
  );
}
