import type { Metadata } from 'next';
import { locales, defaultLocale, type Locale } from '@/i18n/config';

/**
 * SEO Utilities for Coffee Flow
 * 
 * Handles metadata generation, hreflang links, and Open Graph configuration.
 */

// =============================================================================
// Constants
// =============================================================================

export const SITE_CONFIG = {
  name: 'Coffee Flow',
  domain: 'https://coffeeflow.app', // Update with actual domain
  twitterHandle: '@coffeeflow',
  defaultImage: '/og-image.png',
} as const;

// =============================================================================
// Hreflang Generation
// =============================================================================

export interface AlternateLinks {
  canonical: string;
  languages: Record<string, string>;
}

/**
 * Generate alternate links for all locales
 */
export function generateAlternateLinks(
  pathname: string,
  currentLocale: Locale
): AlternateLinks {
  const baseUrl = SITE_CONFIG.domain;
  
  // Remove locale prefix from pathname if present
  const cleanPath = pathname.replace(/^\/(en|pt|es)/, '') || '/';
  
  const languages: Record<string, string> = {};
  
  // Add all locale variants
  for (const locale of locales) {
    languages[locale] = `${baseUrl}/${locale}${cleanPath === '/' ? '' : cleanPath}`;
  }
  
  // Add x-default (points to default locale)
  languages['x-default'] = `${baseUrl}/${defaultLocale}${cleanPath === '/' ? '' : cleanPath}`;

  return {
    canonical: languages[currentLocale],
    languages,
  };
}

/**
 * Generate metadata alternates for Next.js
 */
export function generateMetadataAlternates(
  pathname: string,
  currentLocale: Locale
): Metadata['alternates'] {
  const { canonical, languages } = generateAlternateLinks(pathname, currentLocale);

  return {
    canonical,
    languages,
  };
}

// =============================================================================
// Metadata Helpers
// =============================================================================

export interface PageMetadataOptions {
  title: string;
  description: string;
  locale: Locale;
  pathname: string;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

/**
 * Generate complete page metadata with Open Graph and Twitter cards
 */
export function generatePageMetadata(options: PageMetadataOptions): Metadata {
  const {
    title,
    description,
    locale,
    pathname,
    image = SITE_CONFIG.defaultImage,
    type = 'website',
    noIndex = false,
  } = options;

  const fullTitle = `${title} | ${SITE_CONFIG.name}`;
  const imageUrl = image.startsWith('http') ? image : `${SITE_CONFIG.domain}${image}`;
  const alternates = generateMetadataAlternates(pathname, locale);
  const canonicalUrl = `${SITE_CONFIG.domain}/${locale}${pathname === '/' ? '' : pathname}`;

  return {
    title: fullTitle,
    description,
    alternates,
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: localeToOGLocale(locale),
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map(localeToOGLocale),
      type,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [imageUrl],
      creator: SITE_CONFIG.twitterHandle,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

/**
 * Convert locale to Open Graph format
 */
function localeToOGLocale(locale: Locale): string {
  const map: Record<Locale, string> = {
    en: 'en_US',
    pt: 'pt_BR',
    es: 'es_ES',
  };
  return map[locale];
}

// =============================================================================
// Recipe-specific SEO
// =============================================================================

export interface RecipeSEOData {
  name: string;
  description: string;
  prepTime: number; // in seconds
  totalTime: number; // in seconds
  yield: string;
  ingredients: string[];
  keywords: string[];
}

/**
 * Recipe method SEO data factory
 */
export function getRecipeSEOData(
  method: string,
  locale: Locale,
  coffeeGrams: number,
  waterGrams: number
): RecipeSEOData {
  const recipes: Record<string, Record<Locale, RecipeSEOData>> = {
    'v60-kasuya-46': {
      en: {
        name: 'Kasuya 4:6 Method',
        description: 'Tetsu Kasuya\'s World Brewers Cup winning pour-over technique. Control sweetness, acidity, and body with precision.',
        prepTime: 60,
        totalTime: 210,
        yield: `${waterGrams - coffeeGrams * 2}ml coffee`,
        ingredients: [
          `${coffeeGrams}g medium-coarse ground coffee`,
          `${waterGrams}g filtered water at 93°C`,
        ],
        keywords: ['kasuya', '4:6 method', 'pour over', 'V60', 'specialty coffee', 'manual brewing'],
      },
      pt: {
        name: 'Metodo Kasuya 4:6',
        description: 'Tecnica de pour-over vencedora do World Brewers Cup de Tetsu Kasuya. Controle docura, acidez e corpo com precisao.',
        prepTime: 60,
        totalTime: 210,
        yield: `${waterGrams - coffeeGrams * 2}ml de cafe`,
        ingredients: [
          `${coffeeGrams}g de cafe moido medio-grosso`,
          `${waterGrams}g de agua filtrada a 93°C`,
        ],
        keywords: ['kasuya', 'metodo 4:6', 'pour over', 'V60', 'cafe especial', 'preparo manual'],
      },
      es: {
        name: 'Metodo Kasuya 4:6',
        description: 'Tecnica de pour-over ganadora del World Brewers Cup de Tetsu Kasuya. Controla dulzura, acidez y cuerpo con precision.',
        prepTime: 60,
        totalTime: 210,
        yield: `${waterGrams - coffeeGrams * 2}ml de cafe`,
        ingredients: [
          `${coffeeGrams}g de cafe molido medio-grueso`,
          `${waterGrams}g de agua filtrada a 93°C`,
        ],
        keywords: ['kasuya', 'metodo 4:6', 'pour over', 'V60', 'cafe de especialidad', 'preparacion manual'],
      },
    },
    'v60-standard': {
      en: {
        name: 'Standard V60 Pour Over',
        description: 'Classic 4-pour V60 method for balanced and consistent extraction.',
        prepTime: 60,
        totalTime: 180,
        yield: `${waterGrams - coffeeGrams * 2}ml coffee`,
        ingredients: [
          `${coffeeGrams}g medium ground coffee`,
          `${waterGrams}g filtered water at 93°C`,
        ],
        keywords: ['V60', 'pour over', 'drip coffee', 'manual brewing', 'hario'],
      },
      pt: {
        name: 'V60 Pour Over Padrao',
        description: 'Metodo V60 classico de 4 despejos para extracao equilibrada e consistente.',
        prepTime: 60,
        totalTime: 180,
        yield: `${waterGrams - coffeeGrams * 2}ml de cafe`,
        ingredients: [
          `${coffeeGrams}g de cafe moido medio`,
          `${waterGrams}g de agua filtrada a 93°C`,
        ],
        keywords: ['V60', 'pour over', 'cafe coado', 'preparo manual', 'hario'],
      },
      es: {
        name: 'V60 Pour Over Estandar',
        description: 'Metodo V60 clasico de 4 vertidos para extraccion equilibrada y consistente.',
        prepTime: 60,
        totalTime: 180,
        yield: `${waterGrams - coffeeGrams * 2}ml de cafe`,
        ingredients: [
          `${coffeeGrams}g de cafe molido medio`,
          `${waterGrams}g de agua filtrada a 93°C`,
        ],
        keywords: ['V60', 'pour over', 'cafe filtrado', 'preparacion manual', 'hario'],
      },
    },
  };

  return recipes[method]?.[locale] || recipes['v60-standard'][locale];
}
