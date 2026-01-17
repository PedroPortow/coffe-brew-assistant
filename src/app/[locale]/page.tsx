import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BrewConfigurator } from '@/components/brew';
import { generatePageMetadata, WebsiteSchema, SITE_CONFIG } from '@/lib/seo';
import type { Locale } from '@/i18n/config';

/**
 * Home Page - Server Component
 * 
 * Renders the main recipe selection and configuration interface.
 * Fully SEO-optimized with metadata, hreflang, and JSON-LD.
 */

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return generatePageMetadata({
    title: t('home.title'),
    description: t('home.description'),
    locale: locale as Locale,
    pathname: '/',
    type: 'website',
  });
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('app');

  return (
    <>
      {/* JSON-LD Structured Data */}
      <WebsiteSchema locale={locale as Locale} />
      
      <main className="min-h-screen bg-app flex flex-col">
        {/* Header */}
        <header className="border-b border-border">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-primary">
                  {t('title')}
                </h1>
                <p className="text-sm text-secondary mt-1">
                  {t('tagline')}
                </p>
              </div>
              
              {/* Language Switcher */}
              <LanguageSwitcher currentLocale={locale} />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-8 flex-1">
          <BrewConfigurator locale={locale} />
        </div>

        {/* Footer */}
        <footer className="border-t border-border mt-auto">
          <div className="container mx-auto px-4 py-4">
            <p className="text-xs text-secondary text-center font-mono">
              {SITE_CONFIG.name} v0.1.0
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}

/**
 * Language Switcher Component
 */
function LanguageSwitcher({ currentLocale }: { currentLocale: string }) {
  const localeLabels: Record<string, string> = {
    en: 'EN',
    pt: 'PT',
    es: 'ES',
  };

  return (
    <div className="flex items-center gap-1">
      {Object.entries(localeLabels).map(([locale, label]) => (
        <a
          key={locale}
          href={`/${locale}`}
          className={`
            text-xs font-mono uppercase px-2 py-1 rounded-sm border transition-colors
            ${locale === currentLocale 
              ? 'border-accent text-accent bg-accent/10' 
              : 'border-border text-secondary hover:text-primary hover:border-secondary'
            }
          `}
        >
          {label}
        </a>
      ))}
    </div>
  );
}
