'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCheck, Globe, Images, Mail, TriangleAlert, Trophy, type LucideIcon } from 'lucide-react';
import { logout, type ActionResult } from '@/actions/admin';
import type { Locale } from '@/lib/i18n';
import type { Award, Message, Photo } from '@/lib/types';
import type { AdminStrings } from '../strings';
import AwardsPanel from './AwardsPanel';
import ContentPanel from './ContentPanel';
import MessagesPanel from './MessagesPanel';
import PhotosPanel from './PhotosPanel';

type Tab = 'photos' | 'awards' | 'content' | 'messages';
export type Notify = (result: ActionResult, successText: string) => boolean;

interface Props {
  locale: Locale;
  t: AdminStrings;
  email: string;
  photos: Photo[];
  awards: Award[];
  content: Record<string, Record<string, unknown>>;
  messages: Message[];
}

export default function Dashboard({ locale, t, email, photos, awards, content, messages }: Props) {
  const [tab, setTab] = useState<Tab>('photos');
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const unread = messages.filter((m) => !m.read).length;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify: Notify = (result, successText) => {
    setToast(result.ok ? { ok: true, text: successText } : { ok: false, text: `${t.status.error}: ${result.error}` });
    return result.ok;
  };

  const tabs: { id: Tab; label: string; icon: LucideIcon; badge?: number }[] = [
    { id: 'photos', label: t.tabs.photos, icon: Images },
    { id: 'awards', label: t.tabs.awards, icon: Trophy },
    { id: 'content', label: t.tabs.content, icon: Globe },
    { id: 'messages', label: t.tabs.messages, icon: Mail, badge: unread },
  ];

  return (
    <main id="main" className="min-h-screen bg-ink px-4 pt-24 pb-20 text-white md:px-10 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-col items-center justify-between gap-6 border-s-4 border-primary-container ps-4 md:mb-16 md:flex-row md:border-s-8 md:ps-8">
          <h1 className="font-display text-3xl leading-none font-black tracking-tight uppercase md:text-6xl">
            {t.header.title} <span className="text-primary-container">{t.header.subtitle}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs text-gray-500" dir="ltr">{email}</span>
            <Link href={`/${locale}`} className="border border-white/10 px-6 py-3 text-xs font-black tracking-widest uppercase hover:bg-white/5">
              {t.header.viewSite}
            </Link>
            <form action={logout}>
              <input type="hidden" name="locale" value={locale} />
              <button className="border border-white/10 px-6 py-3 text-xs font-black tracking-widest uppercase transition-all hover:bg-white hover:text-black">
                {t.header.logout}
              </button>
            </form>
          </div>
        </header>

        <nav role="tablist" className="scrollbar-none sticky top-0 z-40 mb-10 flex gap-2 overflow-x-auto border-b border-white/5 bg-ink/80 pb-2 backdrop-blur-md md:gap-8">
          {tabs.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`relative flex flex-1 flex-col items-center gap-2 border-b-2 px-4 py-4 transition-all md:flex-none md:flex-row md:gap-4 md:border-b-4 md:px-8 md:py-5 ${
                tab === id ? 'border-primary-container bg-white/[0.04] text-white' : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <Icon size={22} />
              <span className="text-[10px] font-black tracking-widest uppercase md:text-sm">{label}</span>
              {!!badge && <span className="absolute top-2 end-2 rounded-full bg-primary-container px-1.5 text-[10px] font-black text-black">{badge}</span>}
            </button>
          ))}
        </nav>

        {tab === 'photos' && <PhotosPanel locale={locale} t={t} photos={photos} notify={notify} />}
        {tab === 'awards' && <AwardsPanel locale={locale} t={t} awards={awards} notify={notify} />}
        {tab === 'content' && <ContentPanel locale={locale} t={t} content={content} notify={notify} />}
        {tab === 'messages' && <MessagesPanel locale={locale} t={t} messages={messages} notify={notify} />}
      </div>

      {toast && (
        <div
          role="status"
          className={`animate-fade-up fixed start-6 bottom-6 z-50 flex items-center gap-3 px-6 py-4 text-xs font-black tracking-widest uppercase shadow-2xl md:start-10 md:px-10 md:py-5 ${
            toast.ok ? 'bg-primary-container text-black' : 'bg-red-600 text-white'
          }`}
        >
          {toast.ok ? <CheckCheck size={18} /> : <TriangleAlert size={18} />}
          {toast.text}
        </div>
      )}
    </main>
  );
}
