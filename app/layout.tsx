import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
