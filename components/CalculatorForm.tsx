'use client';

import { useState } from 'react';
import { CalculatorField } from '@/lib/types';
import { CalculatorConfigData } from '@/lib/calculator-configs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CalculatorFormProps {
  calculator: CalculatorConfigData;
  onCalculate: (values: Record<string, any>) => void;
}

export function CalculatorForm({ calculator, onCalculate }: CalculatorFormProps) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Валидация
    const newErrors: Record<string, string> = {};
    calculator.fields.forEach((field) => {
      if (field.required && !values[field.name]) {
        newErrors[field.name] = `${field.label} обязательно для заполнения`;
      }
      if (field.type === 'number' && values[field.name]) {
        const numValue = parseFloat(values[field.name]);
        if (field.min !== undefined && numValue < field.min) {
          newErrors[field.name] = `Минимальное значение: ${field.min}`;
        }
        if (field.max !== undefined && numValue > field.max) {
          newErrors[field.name] = `Максимальное значение: ${field.max}`;
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onCalculate(values);
  };

  const renderField = (field: CalculatorField) => {
    switch (field.type) {
      case 'number':
        return (
          <div className="relative">
            <Input
              id={field.name}
              type="number"
              placeholder={field.placeholder}
              value={values[field.name] || ''}
              onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
              min={field.min}
              max={field.max}
              step={field.step}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {field.unit && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                {field.unit}
              </span>
            )}
          </div>
        );

      case 'select':
        return (
          <Select
            value={values[field.name] || ''}
            onValueChange={(value) => setValues({ ...values, [field.name]: value })}
          >
            <SelectTrigger id={field.name} className={errors[field.name] ? 'border-red-500' : ''}>
              <SelectValue placeholder={field.placeholder || 'Выберите значение'} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'text':
        return (
          <Input
            id={field.name}
            type="text"
            placeholder={field.placeholder}
            value={values[field.name] || ''}
            onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
            className={errors[field.name] ? 'border-red-500' : ''}
          />
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {calculator.fields.map((field) => (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {renderField(field)}
          {field.description && (
            <p className="text-sm text-muted-foreground">{field.description}</p>
          )}
          {errors[field.name] && (
            <p className="text-sm text-red-500">{errors[field.name]}</p>
          )}
        </div>
      ))}
      
      <Button type="submit" size="lg" className="w-full">
        Рассчитать
      </Button>
    </form>
  );
}