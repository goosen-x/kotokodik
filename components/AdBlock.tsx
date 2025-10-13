'use client';

import { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';

interface AdBlockProps {
  slot: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'vertical' | 'horizontal';
  className?: string;
  style?: React.CSSProperties;
  testMode?: boolean;
}

export function AdBlock({ 
  slot, 
  format = 'auto', 
  className = '',
  style,
  testMode = false 
}: AdBlockProps) {
  const adRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    if (!testMode && typeof window !== 'undefined' && (window as any).adsbygoogle) {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (err) {
        console.error('AdSense error:', err);
      }
    }
  }, [testMode]);

  // В тестовом режиме показываем заглушку
  if (testMode || process.env.NODE_ENV === 'development') {
    return (
      <Card className={`p-4 bg-muted/20 border-dashed ${className}`}>
        <div className="text-center text-muted-foreground">
          <p className="text-sm font-medium">Рекламный блок</p>
          <p className="text-xs mt-1">Slot: {slot}</p>
          <p className="text-xs">Format: {format}</p>
        </div>
      </Card>
    );
  }

  return (
    <ins
      ref={adRef}
      className={`adsbygoogle ${className}`}
      style={{ display: 'block', ...style }}
      data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive="true"
    />
  );
}