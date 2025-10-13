import { CalculatorResult } from './types';

export const calculatorFunctions: Record<string, (values: Record<string, any>) => CalculatorResult> = {
  'bmi-calculator': (values) => {
    const weight = parseFloat(values.weight);
    const height = parseFloat(values.height) / 100;
    const bmi = weight / (height * height);
    
    let category = '';
    if (bmi < 18.5) category = 'Недостаточная масса тела';
    else if (bmi < 25) category = 'Нормальная масса тела';
    else if (bmi < 30) category = 'Избыточная масса тела';
    else category = 'Ожирение';
    
    return {
      primary: {
        label: 'Ваш ИМТ',
        value: bmi.toFixed(1),
        unit: 'кг/м²',
      },
      secondary: [
        {
          label: 'Категория',
          value: category,
        },
      ],
      explanation: `Индекс массы тела (ИМТ) — это показатель, который используется для оценки соответствия массы тела и роста человека. ИМТ рассчитывается по формуле: вес (кг) / рост² (м).`,
    };
  },
  
  'loan-calculator': (values) => {
    const principal = parseFloat(values.amount);
    const rate = parseFloat(values.rate) / 100 / 12;
    const term = parseInt(values.term);
    
    const payment = principal * (rate * Math.pow(1 + rate, term)) / (Math.pow(1 + rate, term) - 1);
    const totalAmount = payment * term;
    const totalInterest = totalAmount - principal;
    
    return {
      primary: {
        label: 'Ежемесячный платеж',
        value: Math.round(payment),
        unit: '₽',
      },
      secondary: [
        {
          label: 'Общая сумма выплат',
          value: Math.round(totalAmount),
          unit: '₽',
        },
        {
          label: 'Переплата по кредиту',
          value: Math.round(totalInterest),
          unit: '₽',
        },
        {
          label: 'Процент переплаты',
          value: ((totalInterest / principal) * 100).toFixed(1),
          unit: '%',
        },
      ],
      explanation: 'Расчет выполнен по формуле аннуитетных платежей, при которых ежемесячный платеж остается постоянным на протяжении всего срока кредита.',
    };
  },
};

export function getCalculatorFunction(slug: string): ((values: Record<string, any>) => CalculatorResult) | undefined {
  return calculatorFunctions[slug];
}