import type { Metadata, Viewport } from 'next';
import '../globals.css';
import Navbar from '@/components/Navbar';
import { themeScript } from '@/lib/theme';
import JsonLd from '@/components/JsonLd';
import { getDictionary } from '@/dictionaries';
import { getContent } from '@/lib/data';
import { fontVariables } from '@/lib/fonts';
import { dirOf, locales } from '@/lib/i18n';
import { getLocale } from '@/lib/locale';
import { siteName, siteUrl } from '@/lib/site';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: siteName[locale], template: `%s | ${siteName[locale]}` },
    applicationName: siteName[locale],
    authors: [{ name: siteName[locale] }],
    creator: siteName[locale],
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f2ee' },
    { media: '(prefers-color-scheme: dark)', color: '#131314' },
  ],
  colorScheme: 'light dark',
};

export default async function RootLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [common, about] = await Promise.all([getContent('common', locale), getContent('about', locale)]);

  const sameAs = [common.text('social_instagram'), common.text('social_facebook')].filter(Boolean);
  const portrait = about.image('profile_image');

  return (
    <html lang={locale} dir={dirOf(locale)} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-background text-on-background">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:bg-primary-container focus:px-4 focus:py-2 focus:font-bold focus:text-black"
        >
          {dict.skipToContent}
        </a>
        <Navbar
          locale={locale}
          brand={dict.brand}
          nav={dict.nav}
          switchLabel={dict.switchLanguage}
          menuLabels={dict.menu}
          themeLabel={dict.theme}
        />
        {children}
        <JsonLd
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: siteName[locale],
              url: `${siteUrl}/${locale}`,
              inLanguage: locale,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'Person',
              '@id': `${siteUrl}/#person`,
              name: siteName[locale],
              alternateName: siteName[locale === 'ar' ? 'en' : 'ar'],
              jobTitle: dict.role,
              url: `${siteUrl}/${locale}/about`,
              ...(portrait && { image: `${siteUrl}${portrait.src}` }),
              ...(common.text('contact_email') && { email: common.text('contact_email') }),
              ...(sameAs.length > 0 && { sameAs }),
            },
          ]}
        />
      </body>
    </html>
  );
}
