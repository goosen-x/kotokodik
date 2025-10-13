import { CalculatorResult } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ResultBlockProps {
  result: CalculatorResult | null;
}

export function ResultBlock({ result }: ResultBlockProps) {
  if (!result) return null;

  return (
    <div className="space-y-6">
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="text-2xl">{result.primary.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary">
            {result.primary.value}
            {result.primary.unit && (
              <span className="text-2xl ml-2 text-muted-foreground">
                {result.primary.unit}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {result.secondary && result.secondary.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {result.secondary.map((item, index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <CardDescription>{item.label}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">
                  {item.value}
                  {item.unit && (
                    <span className="text-lg ml-1 text-muted-foreground">
                      {item.unit}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {result.explanation && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Пояснение</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{result.explanation}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}