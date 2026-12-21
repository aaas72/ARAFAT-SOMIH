'use client';

import { useParams } from 'next/navigation';
import { getDictionary } from '@/dictionaries';
import { isLocale } from '@/lib/i18n';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useParams<{ locale: string }>();
  const t = getDictionary(isLocale(locale) ? locale : 'ar').error;
  return (
    <main id="main" className="flex min-h-[80vh] grow flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="font-display text-4xl font-black tracking-tighter text-white uppercase">{t.title}</h1>
      <button type="button" onClick={reset} className="bg-primary-container px-8 py-4 text-xs font-black tracking-widest text-black uppercase">
        {t.retry}
      </button>
    </main>
  );
}
