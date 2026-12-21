'use client';

import { useTransition } from 'react';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { deleteMessage, setMessageRead } from '@/actions/admin';
import type { Locale } from '@/lib/i18n';
import type { Message } from '@/lib/types';
import type { AdminStrings } from '../strings';
import type { Notify } from './Dashboard';
import { iconButton, Panel } from './ui';

interface Props {
  locale: Locale;
  t: AdminStrings;
  messages: Message[];
  notify: Notify;
}

export default function MessagesPanel({ locale, t, messages, notify }: Props) {
  const [pending, start] = useTransition();
  const date = new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <Panel title={t.messages.heading}>
      {messages.length === 0 && <p className="text-gray-500">{t.messages.empty}</p>}
      <ul className="flex flex-col gap-4">
        {messages.map((m) => (
          <li key={m.id} className={`border p-6 ${m.read ? 'border-white/5 bg-panel' : 'border-primary-container/40 bg-panel-2'}`}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-black">{m.name}</p>
                <a href={`mailto:${m.email}`} className="text-sm text-primary-container" dir="ltr">{m.email}</a>
                <p className="mt-1 text-xs text-gray-500">{date.format(new Date(m.createdAt))}</p>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${m.email}`} aria-label={t.messages.reply} className={`${iconButton} bg-primary-container text-black`}>
                  <Reply size={15} />
                </a>
                <button
                  type="button"
                  disabled={pending}
                  aria-label={m.read ? t.messages.markUnread : t.messages.markRead}
                  onClick={() => start(async () => void notify(await setMessageRead(m.id, !m.read), t.status.saved))}
                  className={`${iconButton} border border-white/10`}
                >
                  {m.read ? <Mail size={15} /> : <MailOpen size={15} />}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  aria-label={t.actions.delete}
                  onClick={() => confirm(t.actions.confirmDelete) && start(async () => void notify(await deleteMessage(m.id), t.status.deleted))}
                  className={`${iconButton} border border-primary-container/20 text-primary-container`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-gray-300">{m.brief}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
