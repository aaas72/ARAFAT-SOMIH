'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { clientIp, rateLimit } from '@/lib/rate-limit';

export type ContactState = { status: 'idle' | 'success' | 'error' | 'rate-limited' };

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  brief: z.string().trim().min(10).max(5000),
});

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: bots fill every field, people never see this one.
  if (formData.get('website')) return { status: 'success' };

  const ip = clientIp(await headers());
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000)) return { status: 'rate-limited' };

  const parsed = schema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    brief: formData.get('brief'),
  });
  if (!parsed.success) return { status: 'error' };

  const db = await getDb();
  await db.collection('messages').insertOne({ ...parsed.data, read: false, createdAt: new Date() });
  return { status: 'success' };
}
