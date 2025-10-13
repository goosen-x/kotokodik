import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getCalculatorConfigBySlug, calculatorConfigs } from '@/lib/calculator-configs';
import { CalculatorPageClient } from './client';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return calculatorConfigs.map((calc) => ({
    slug: calc.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculatorConfigBySlug(slug);
  
  if (!calculator) {
    return {
      title: 'Страница не найдена',
    };
  }

  return {
    title: calculator.seo.h1,
    description: calculator.seo.metaDescription,
    keywords: calculator.keywords.join(', '),
    openGraph: {
      title: calculator.seo.h1,
      description: calculator.seo.metaDescription,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: calculator.seo.h1,
      description: calculator.seo.metaDescription,
    },
  };
}

export default async function CalculatorPage({ params }: PageProps) {
  const { slug } = await params;
  const calculator = getCalculatorConfigBySlug(slug);

  if (!calculator) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: calculator.title,
    description: calculator.description,
    url: `https://yourdomain.com/${calculator.slug}`,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'RUB',
    },
  };

  const faqJsonLd = calculator.seo.faqs && {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: calculator.seo.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <CalculatorPageClient calculator={calculator} slug={calculator.slug} />
    </>
  );
}