'use client';

import { useActionState } from 'react';
import { login, type LoginState } from '@/actions/admin';
import type { Locale } from '@/lib/i18n';
import type { AdminStrings } from '../strings';

export default function LoginForm({ locale, t }: { locale: Locale; t: AdminStrings }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const input = 'w-full border border-fg/10 bg-ink p-4 text-center text-fg outline-none focus:border-primary-container md:p-5';

  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-ink p-4">
      <div className="w-full max-w-md border border-fg/5 bg-panel p-8 text-center shadow-2xl md:p-12">
        <h1 className="font-display mb-8 text-2xl font-black tracking-tight text-fg md:text-3xl">{t.login.title}</h1>
        <form action={action} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="email" name="email" placeholder={t.login.email} aria-label={t.login.email} className={input} required autoComplete="username" dir="ltr" />
          <input type="password" name="password" placeholder={t.login.password} aria-label={t.login.password} className={input} required autoComplete="current-password" dir="ltr" />
          {state.error && <p role="alert" className="text-sm text-red-400 light:text-red-700">{state.error === 'limited' ? t.login.limited : t.login.invalid}</p>}
          <button disabled={pending} className="w-full bg-primary-container py-4 text-sm font-black text-black uppercase disabled:opacity-60 md:py-5">
            {pending ? t.login.checking : t.login.submit}
          </button>
        </form>
      </div>
    </main>
  );
}
