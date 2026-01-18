import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TimerClient } from './timer-client';

/**
 * Timer Page - Server Component Wrapper
 * 
 * Provides SEO metadata and translations for the timer page.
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
      index: false,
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

  // Get translations for the timer
  const t = await getTranslations({ locale, namespace: 'timer' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const translations = {
    back: t('back'),
    paused: t('paused'),
    complete: t('complete'),
    next: t('next'),
    add: t('add'),
    target: t('target'),
    totalRemaining: t('totalRemaining'),
    done: t('done'),
    step: t('step'),
    overallProgress: t('overallProgress'),
    loading: tCommon('loading'),
    stepTypes: {
      bloom: t('stepTypes.bloom'),
      pour: t('stepTypes.pour'),
      wait: t('stepTypes.wait'),
      swirl: t('stepTypes.swirl'),
      drawdown: t('stepTypes.drawdown'),
    },
  };

  return <TimerClient locale={locale} translations={translations} />;
}
