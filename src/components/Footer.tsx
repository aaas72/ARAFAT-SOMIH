import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { getDictionary } from '@/dictionaries';
import { getContent } from '@/lib/data';
import type { Locale } from '@/lib/i18n';

async function currentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

const linkClass =
  'font-display text-[10px] font-bold tracking-widest text-neutral-500 uppercase transition-colors hover:text-primary-container';

export default async function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [common, year] = await Promise.all([getContent('common', locale), currentYear()]);
  const instagram = common.text('social_instagram');
  const facebook = common.text('social_facebook');

  return (
    <footer className="w-full border-t border-white/10 bg-ink px-6 py-12 md:px-12 lg:px-20 lg:py-16 xl:px-32">
      <div className="container mx-auto flex flex-col items-center justify-between gap-10 lg:flex-row lg:gap-8">
        <div className="flex max-w-sm flex-col gap-4 text-center lg:text-start">
          <p className="font-display text-xl font-black tracking-tighter text-white italic select-none lg:text-lg">{dict.brand}</p>
          {common.text('footer_desc') && (
            <p className="text-[10px] leading-relaxed font-bold tracking-[0.2em] text-neutral-500 uppercase">{common.text('footer_desc')}</p>
          )}
        </div>

        <nav className="flex flex-wrap justify-center gap-6 lg:gap-8">
          <Link href={`/${locale}`} className={linkClass}>{dict.nav.home}</Link>
          <Link href={`/${locale}/work`} className={linkClass}>{dict.nav.work}</Link>
          <Link href={`/${locale}/awards`} className={linkClass}>{dict.nav.awards}</Link>
          <Link href={`/${locale}/about`} className={linkClass}>{dict.nav.about}</Link>
          {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer me" className={linkClass}>Instagram</a>}
          {facebook && <a href={facebook} target="_blank" rel="noopener noreferrer me" className={linkClass}>Facebook</a>}
        </nav>

        <div className="font-display flex flex-col gap-2 text-center text-[10px] font-bold tracking-widest text-neutral-500 uppercase lg:text-end">
          <p>© {year} {dict.brand}. {dict.footer.rights}</p>
          <a href="https://www.linkedin.com/in/abdellahsheikh/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-primary-container">
            {dict.footer.credit}
          </a>
        </div>
      </div>
    </footer>
  );
}
