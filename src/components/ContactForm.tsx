'use client';

import { useActionState } from 'react';
import { ArrowRight } from 'lucide-react';
import { sendMessage, type ContactState } from '@/actions/contact';
import type { Dictionary } from '@/dictionaries';

const fieldClass =
  'w-full rounded-none border-0 border-b border-fg/20 bg-transparent px-0 py-4 text-body-lg text-primary placeholder:text-on-tertiary-container focus:border-primary-container focus:ring-0 focus:outline-none transition-colors';
const labelClass = 'mb-2 block text-label-caps font-bold tracking-widest text-secondary uppercase';

export default function ContactForm({ t }: { t: Dictionary['about']['form'] }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: 'idle' });

  if (state.status === 'success') {
    return <p role="status" className="py-16 text-center text-lg font-bold text-accent">{t.success}</p>;
  }

  return (
    <form action={action} className="relative z-10 space-y-8">
      <div>
        <label className={labelClass} htmlFor="name">{t.nameLabel}</label>
        <input className={fieldClass} id="name" name="name" placeholder={t.namePlaceholder} required minLength={2} maxLength={120} autoComplete="name" />
      </div>
      <div>
        <label className={labelClass} htmlFor="email">{t.emailLabel}</label>
        <input className={fieldClass} id="email" name="email" type="email" placeholder={t.emailPlaceholder} required maxLength={200} autoComplete="email" dir="ltr" />
      </div>
      <div>
        <label className={labelClass} htmlFor="brief">{t.briefLabel}</label>
        <textarea className={`${fieldClass} resize-none`} id="brief" name="brief" rows={4} placeholder={t.briefPlaceholder} required minLength={10} maxLength={5000} />
      </div>
      <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {(state.status === 'error' || state.status === 'rate-limited') && (
        <p role="alert" className="text-sm text-red-400 light:text-red-700">{state.status === 'error' ? t.error : t.rateLimited}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="group font-display mt-8 flex w-full items-center justify-between bg-primary-container px-8 py-6 font-bold tracking-widest text-on-primary-container uppercase transition-all hover:bg-surface-tint active:scale-[0.98] disabled:opacity-60"
      >
        <span>{pending ? t.sending : t.submit}</span>
        <ArrowRight className="transition-transform group-hover:translate-x-2 rtl:rotate-180 rtl:group-hover:-translate-x-2" />
      </button>
    </form>
  );
}
