import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/Header";

// Шрифты лежат в репозитории (app/fonts), без запросов к Google Fonts ни при сборке, ни у посетителя.
// Вариативные woff2 из google/fonts: latin + cyrillic, сайт на русском. Лицензии: app/fonts/licenses/
const geistSans = localFont({
  src: [{ path: "./fonts/Geist-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = localFont({
  src: [{ path: "./fonts/GeistMono-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: 'Котокод — Программирование для детей',
    template: '%s | Котокод',
  },
  description: 'Обучение программированию для детей 5-7 лет через игру. Учите JavaScript вместе с котиком!',
  keywords: 'программирование для детей, обучение программированию, JavaScript для детей, кодинг для детей',
  authors: [{ name: 'Kotocode' }],
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
    title: 'Котокод — Программирование для детей',
    description: 'Обучение программированию для детей 5-7 лет через игру',
    siteName: 'Котокод',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        {children}
      </body>
    </html>
  );
}
