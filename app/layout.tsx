import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import { Suspense } from 'react';
import { Toaster } from 'sonner';
import './globals.css';
import { Amplitude } from '@/amplitude';
import { AuthProvider } from './providers';
import { AuthUrlErrorHandler } from './_components/AuthUrlErrorHandler';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Save It',
  description: 'Save what sparks your curiosity.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-TLMEQ2YMGF');
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-TLMEQ2YMGF"
          strategy="afterInteractive"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <Amplitude />
          <Toaster position="bottom-right" />
          <Suspense fallback={null}>
            <AuthUrlErrorHandler />
          </Suspense>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
