import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getSession } from '@/lib/auth';
import { contentPages } from '@/lib/content-schema';
import { toAward, toPhoto } from '@/lib/data';
import { getDb } from '@/lib/db';
import type { Locale } from '@/lib/i18n';
import { getLocale } from '@/lib/locale';
import type { Message } from '@/lib/types';
import Dashboard from './_components/Dashboard';
import LoginForm from './_components/LoginForm';
import { getAdminStrings } from './strings';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: getAdminStrings(locale).metaTitle, robots: { index: false, follow: false } };
}

export default async function AdminPage() {
  const locale = await getLocale();
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink" />}>
      <AdminGate locale={locale} />
    </Suspense>
  );
}

/** Reads the session cookie at request time; never cached. */
async function AdminGate({ locale }: { locale: Locale }) {
  const t = getAdminStrings(locale);
  const session = await getSession();
  if (!session) return <LoginForm locale={locale} t={t} />;

  const db = await getDb();
  const [photos, awards, contentDocs, messages] = await Promise.all([
    db.collection('photos').find().sort({ order: 1, createdAt: -1 }).toArray(),
    db.collection('awards').find().sort({ year: -1, _id: -1 }).toArray(),
    db.collection('content').find().toArray(),
    db.collection('messages').find().sort({ createdAt: -1 }).limit(500).toArray(),
  ]);

  const content = Object.fromEntries(
    contentPages.map((page) => [page, (contentDocs.find((d) => d.page === page)?.values ?? {}) as Record<string, unknown>]),
  );

  return (
    <Dashboard
      locale={locale}
      t={t}
      email={session.email}
      photos={photos.map(toPhoto)}
      awards={awards.map(toAward)}
      content={content}
      messages={messages.map(
        (m): Message => ({
          id: m._id.toString(),
          name: m.name,
          email: m.email,
          brief: m.brief,
          read: !!m.read,
          createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : String(m.createdAt),
        }),
      )}
    />
  );
}
