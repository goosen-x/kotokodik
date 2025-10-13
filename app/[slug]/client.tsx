'use client';

import { useState } from 'react';
import { CalculatorResult } from '@/lib/types';
import { CalculatorConfigData } from '@/lib/calculator-configs';
import { getCalculatorFunction } from '@/lib/calculator-functions';
import { CalculatorForm } from '@/components/CalculatorForm';
import { ResultBlock } from '@/components/ResultBlock';

interface CalculatorPageClientProps {
  calculator: CalculatorConfigData;
  slug: string;
}

export function CalculatorPageClient({ calculator, slug }: CalculatorPageClientProps) {
  const [result, setResult] = useState<CalculatorResult | null>(null);
  
  const handleCalculate = (values: Record<string, any>) => {
    const calculateFunction = getCalculatorFunction(slug);
    if (calculateFunction) {
      const calcResult = calculateFunction(values);
      setResult(calcResult);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            {calculator.seo.h1}
          </h1>
          <p className="text-xl text-muted-foreground">
            {calculator.description}
          </p>
        </header>

        {calculator.seo.contentBefore && (
          <div 
            className="prose prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: calculator.seo.contentBefore }}
          />
        )}

        <div className="grid gap-8 lg:grid-cols-2 mb-8">
          <div>
            <div className="bg-card rounded-lg border p-6">
              <h2 className="text-2xl font-semibold mb-6">
                Параметры расчета
              </h2>
              <CalculatorForm
                calculator={calculator}
                onCalculate={handleCalculate}
              />
            </div>
          </div>

          <div>
            {result && (
              <div>
                <h2 className="text-2xl font-semibold mb-6">
                  Результаты расчета
                </h2>
                <ResultBlock result={result} />
              </div>
            )}
          </div>
        </div>

        {calculator.seo.contentAfter && (
          <div 
            className="prose prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: calculator.seo.contentAfter }}
          />
        )}

        {calculator.seo.faqs && calculator.seo.faqs.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold mb-8">Часто задаваемые вопросы</h2>
            <div className="space-y-6">
              {calculator.seo.faqs.map((faq, index) => (
                <div key={index} className="bg-card rounded-lg border p-6">
                  <h3 className="text-xl font-semibold mb-3">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}