import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from '@/i18n/config';

export default createMiddleware({
  // All locales that are supported
  locales,
  // Default locale when no locale matches
  defaultLocale,
  // Always show locale prefix in URL (strict routing)
  localePrefix: 'always',
});

export const config = {
  // Match all pathnames except for:
  // - API routes
  // - _next (Next.js internals)
  // - Static files (images, fonts, etc.)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
