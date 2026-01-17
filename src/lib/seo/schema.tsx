import type { Recipe } from '@/lib/calculators';
import type { Locale } from '@/i18n/config';
import { SITE_CONFIG, getRecipeSEOData } from '@/lib/seo/metadata';

/**
 * JSON-LD Schema Types for Coffee Recipes
 * 
 * Implements schema.org/Recipe for rich search results.
 */

// =============================================================================
// Schema.org Types
// =============================================================================

interface SchemaOrgRecipe {
  '@context': 'https://schema.org';
  '@type': 'Recipe';
  name: string;
  description: string;
  image?: string[];
  author: {
    '@type': 'Organization';
    name: string;
    url: string;
  };
  datePublished: string;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  recipeYield: string;
  recipeCategory: string;
  recipeCuisine: string;
  keywords: string;
  recipeIngredient: string[];
  recipeInstructions: SchemaOrgHowToStep[];
  nutrition?: {
    '@type': 'NutritionInformation';
    servingSize: string;
    calories?: string;
  };
  aggregateRating?: {
    '@type': 'AggregateRating';
    ratingValue: number;
    ratingCount: number;
  };
}

interface SchemaOrgHowToStep {
  '@type': 'HowToStep';
  name: string;
  text: string;
  position: number;
}

// =============================================================================
// Duration Formatter (ISO 8601)
// =============================================================================

/**
 * Convert seconds to ISO 8601 duration format (PT#M#S)
 */
function secondsToISO8601(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  
  if (mins === 0) {
    return `PT${secs}S`;
  }
  if (secs === 0) {
    return `PT${mins}M`;
  }
  return `PT${mins}M${secs}S`;
}

// =============================================================================
// Recipe Schema Generator
// =============================================================================

export interface RecipeSchemaProps {
  recipe: Recipe;
  locale: Locale;
  url: string;
}

/**
 * Generate schema.org/Recipe JSON-LD data
 */
export function generateRecipeSchema(props: RecipeSchemaProps): SchemaOrgRecipe {
  const { recipe, locale, url } = props;
  
  const coffeeGrams = 'coffeeGrams' in recipe.settings 
    ? recipe.settings.coffeeGrams 
    : 20;
  const ratio = 'ratio' in recipe.settings 
    ? recipe.settings.ratio 
    : 15;
  const waterGrams = coffeeGrams * ratio;

  // Get localized SEO data
  const seoData = getRecipeSEOData(recipe.method, locale, coffeeGrams, waterGrams);

  // Convert recipe steps to HowToStep format
  const instructions: SchemaOrgHowToStep[] = recipe.steps.map((step, index) => ({
    '@type': 'HowToStep',
    name: step.label,
    text: step.description || `${step.label}: ${step.waterGrams > 0 ? `Pour ${step.waterGrams}g of water` : 'Wait'}`,
    position: index + 1,
  }));

  // Build the schema
  const schema: SchemaOrgRecipe = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: seoData.name,
    description: seoData.description,
    image: [`${SITE_CONFIG.domain}/images/recipes/${recipe.method}.jpg`],
    author: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.domain,
    },
    datePublished: new Date().toISOString().split('T')[0],
    prepTime: secondsToISO8601(seoData.prepTime),
    cookTime: secondsToISO8601(recipe.totalTimeSeconds),
    totalTime: secondsToISO8601(seoData.prepTime + recipe.totalTimeSeconds),
    recipeYield: seoData.yield,
    recipeCategory: 'Beverage',
    recipeCuisine: 'Coffee',
    keywords: seoData.keywords.join(', '),
    recipeIngredient: seoData.ingredients,
    recipeInstructions: instructions,
    nutrition: {
      '@type': 'NutritionInformation',
      servingSize: '1 cup',
      calories: '2 calories', // Black coffee
    },
  };

  return schema;
}

// =============================================================================
// React Component
// =============================================================================

/**
 * RecipeSchema Component
 * 
 * Renders a JSON-LD script tag for schema.org/Recipe structured data.
 * Should be placed in the <head> or at the top of the page body.
 */
export function RecipeSchema({ recipe, locale, url }: RecipeSchemaProps) {
  const schema = generateRecipeSchema({ recipe, locale, url });

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema, null, 0),
      }}
    />
  );
}

// =============================================================================
// Additional Schema Types
// =============================================================================

interface SchemaOrgWebSite {
  '@context': 'https://schema.org';
  '@type': 'WebSite';
  name: string;
  url: string;
  description: string;
  potentialAction?: {
    '@type': 'SearchAction';
    target: string;
    'query-input': string;
  };
}

/**
 * Generate WebSite schema for the home page
 */
export function generateWebsiteSchema(locale: Locale): SchemaOrgWebSite {
  const descriptions: Record<Locale, string> = {
    en: 'Precision brewing app for perfect pour-over coffee. Master the Kasuya 4:6 method and more.',
    pt: 'Aplicativo de preparo de precisao para cafe pour-over perfeito. Domine o metodo Kasuya 4:6 e mais.',
    es: 'Aplicacion de preparacion de precision para cafe pour-over perfecto. Domina el metodo Kasuya 4:6 y mas.',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.domain}/${locale}`,
    description: descriptions[locale],
  };
}

/**
 * WebsiteSchema Component
 */
export function WebsiteSchema({ locale }: { locale: Locale }) {
  const schema = generateWebsiteSchema(locale);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema, null, 0),
      }}
    />
  );
}

interface SchemaOrgBreadcrumbList {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  itemListElement: Array<{
    '@type': 'ListItem';
    position: number;
    name: string;
    item: string;
  }>;
}

/**
 * Generate Breadcrumb schema
 */
export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
): SchemaOrgBreadcrumbList {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * BreadcrumbSchema Component
 */
export function BreadcrumbSchema({ items }: { items: Array<{ name: string; url: string }> }) {
  const schema = generateBreadcrumbSchema(items);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema, null, 0),
      }}
    />
  );
}
