import { revalidateTag } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';
import { tags } from '@/lib/data';

/**
 * Refreshes every cached page. Called by the server itself after it starts (pages
 * are prerendered without a database, see lib/startup.ts) and usable after editing
 * the database by hand:  curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" .../api/revalidate
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const ok = !!secret && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  for (const tag of Object.values(tags)) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: Object.values(tags) });
}
