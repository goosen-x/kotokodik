import { MetadataRoute } from 'next';
import { calculatorConfigs } from '@/lib/calculator-configs';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://yourdomain.com';

  // Главная страница
  const routes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
  ];

  // Страницы калькуляторов
  const calculatorRoutes = calculatorConfigs.map((calculator) => ({
    url: `${baseUrl}/${calculator.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...routes, ...calculatorRoutes];
}