import type { Metadata, Viewport } from 'next';
import { inter, jetbrainsMono } from '@/lib/fonts';
import '@/styles/globals.css';

/**
 * Root Layout - Base HTML structure
 * All metadata defined here serves as defaults
 */
export const metadata: Metadata = {
  metadataBase: new URL('https://coffeeflow.app'),
  title: {
    default: 'Coffee Flow - Precision Pour-Over Brewing',
    template: '%s | Coffee Flow',
  },
  description: 'Master the art of pour-over coffee with precision brewing timers. Features Kasuya 4:6 method, V60 recipes, and step-by-step guidance.',
  keywords: ['coffee', 'pour over', 'V60', 'Kasuya 4:6', 'brewing timer', 'specialty coffee'],
  authors: [{ name: 'Coffee Flow' }],
  creator: 'Coffee Flow',
  publisher: 'Coffee Flow',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Coffee Flow',
  },
  openGraph: {
    type: 'website',
    siteName: 'Coffee Flow',
    locale: 'en_US',
    description: 'Master the art of pour-over coffee with precision brewing timers. Features Kasuya 4:6 method, V60 recipes, and step-by-step guidance.',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@coffeeflow',
    description: 'Master the art of pour-over coffee with precision brewing timers. Features Kasuya 4:6 method, V60 recipes, and step-by-step guidance.',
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

export const viewport: Viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html 
      lang="en" 
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-app text-primary antialiased scrollbar-dark">
        {children}
      </body>
    </html>
  );
}
