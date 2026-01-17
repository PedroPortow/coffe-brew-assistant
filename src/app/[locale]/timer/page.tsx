import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/config';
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

  return generatePageMetadata({
    title: t('timer.title'),
    description: t('timer.description'),
    locale: locale as Locale,
    pathname: '/timer',
    type: 'website',
    noIndex: true, // Timer is a dynamic page, don't index
  });
}

export default async function TimerPage({ params }: TimerPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <TimerClient locale={locale} />;
}
