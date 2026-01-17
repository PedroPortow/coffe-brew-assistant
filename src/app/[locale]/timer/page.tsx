import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TimerClient } from './timer-client';

/**
 * Timer Page - Server Component Wrapper
 * 
 * Provides SEO metadata for the timer page.
 * The actual timer UI is a client component.
 */

interface TimerPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: TimerPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  const title = t('timer.title');
  const description = t('timer.description');

  return {
    title,
    description,
    robots: {
      index: false, // Timer is a dynamic page, don't index
      follow: false,
    },
    openGraph: {
      title,
      description,
    },
  };
}

export default async function TimerPage({ params }: TimerPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <TimerClient locale={locale} />;
}
