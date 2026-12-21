import { connection } from 'next/server';
import { pingDb } from '@/lib/db';

/**
 * Liveness check for Docker and external monitoring: 200 when the app and MongoDB
 * answer, 503 otherwise. `connection()` keeps it out of the build-time prerender
 * (the Cache Components equivalent of `dynamic = 'force-dynamic'`).
 */
export async function GET() {
  await connection();
  const headers = { 'Cache-Control': 'no-store' };
  try {
    await pingDb(3000);
    return Response.json({ status: 'ok' }, { headers });
  } catch {
    return Response.json({ status: 'error', database: 'unreachable' }, { status: 503, headers });
  }
}
