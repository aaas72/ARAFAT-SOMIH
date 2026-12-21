export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

/** Used when the visitor's language can't be detected. */
export const defaultLocale: Locale = 'ar';

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const dirOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr');

export const otherLocale = (locale: Locale): Locale => (locale === 'ar' ? 'en' : 'ar');

/** Open Graph locale codes. */
export const ogLocale: Record<Locale, string> = { ar: 'ar_SA', en: 'en_US' };

export type Localized = Record<Locale, string>;
