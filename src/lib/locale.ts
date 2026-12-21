import { notFound } from 'next/navigation';
import { locale as localeParam } from 'next/root-params';
import { isLocale, type Locale } from './i18n';

/** The current locale from the URL (/ar/... or /en/...), readable from any Server Component. */
export async function getLocale(): Promise<Locale> {
  const value = await localeParam();
  if (!value || !isLocale(value)) notFound();
  return value;
}
