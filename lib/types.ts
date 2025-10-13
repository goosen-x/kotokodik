export type FieldType = 'number' | 'select' | 'text' | 'date';

export interface FieldOption {
  label: string;
  value: string | number;
}

export interface CalculatorField {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  defaultValue?: string | number;
  min?: number;
  max?: number;
  step?: number;
  options?: FieldOption[];
  unit?: string;
  description?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface CalculatorConfig {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  fields: CalculatorField[];
  calculate: (values: Record<string, any>) => CalculatorResult;
  seo: {
    h1: string;
    metaDescription: string;
    contentBefore?: string;
    contentAfter?: string;
    faqs?: FAQItem[];
  };
}

export interface CalculatorResult {
  primary: {
    label: string;
    value: string | number;
    unit?: string;
  };
  secondary?: Array<{
    label: string;
    value: string | number;
    unit?: string;
  }>;
  explanation?: string;
}