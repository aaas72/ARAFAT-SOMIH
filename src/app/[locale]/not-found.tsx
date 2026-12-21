import Link from 'next/link';
import { getDictionary } from '@/dictionaries';
import { getLocale } from '@/lib/locale';

export default async function NotFound() {
  const locale = await getLocale();
  const t = getDictionary(locale).notFound;
  return (
    <main id="main" className="flex min-h-[80vh] grow flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="font-mono text-xs tracking-[0.5em] text-primary-container">404</p>
      <h1 className="font-display text-5xl font-black tracking-tighter text-white uppercase lg:text-7xl">{t.title}</h1>
      <p className="text-gray-400">{t.text}</p>
      <Link href={`/${locale}`} className="mt-4 bg-primary-container px-8 py-4 text-xs font-black tracking-widest text-black uppercase">
        {t.back}
      </Link>
    </main>
  );
}
