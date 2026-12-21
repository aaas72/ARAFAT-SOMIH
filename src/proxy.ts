import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';

/** Picks the best supported language from the cookie, then the Accept-Language header. */
function detectLocale(request: NextRequest): Locale {
  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  if (saved && isLocale(saved)) return saved;

  const accepted = (request.headers.get('accept-language') || '')
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=');
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return (accepted.find((a) => isLocale(a.lang))?.lang as Locale) ?? defaultLocale;
}

/** Sends paths without a language prefix (e.g. /work) to /ar/work or /en/work. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${url.pathname === '/' ? '' : url.pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  // Only paths that don't already start with a locale, and aren't files, media or APIs.
  // Must be a static literal; keep in sync with `locales` in lib/i18n.ts.
  matcher: ['/((?!(?:ar|en)(?:/|$)|api/|media/|_next/|.*\\..*).*)'],
};
