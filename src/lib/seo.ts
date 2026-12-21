import type { Metadata } from 'next';
import { defaultLocale, locales, ogLocale, otherLocale, type Locale } from './i18n';
import { siteName } from './site';
import type { Media } from './types';

interface PageMeta {
  locale: Locale;
  /** Path after the locale, e.g. '' for home or '/work'. */
  path: string;
  title: string;
  description: string;
  image?: Media | null;
  imageAlt?: string;
  type?: 'website' | 'article' | 'profile';
  /** Use the title as-is instead of applying the layout's "%s | Brand" template. */
  absoluteTitle?: boolean;
}

/** Canonical URL, hreflang alternates, Open Graph and Twitter card for one page. */
export function pageMetadata({ locale, path, title, description, image, imageAlt, type = 'website', absoluteTitle }: PageMeta): Metadata {
  const url = `/${locale}${path}`;
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  const images = image ? [{ url: image.src, width: image.width, height: image.height, alt: imageAlt || title }] : undefined;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: { ...languages, 'x-default': `/${defaultLocale}${path}` },
    },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: siteName[locale],
      locale: ogLocale[locale],
      alternateLocale: ogLocale[otherLocale(locale)],
      images,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image.src] : undefined,
    },
  };
}

/** Plain text for meta tags: drops the {highlight} braces and line breaks. */
export function plain(text: string): string {
  return text.replace(/[{}]/g, '').replace(/\s*\n\s*/g, ' ').trim();
}
