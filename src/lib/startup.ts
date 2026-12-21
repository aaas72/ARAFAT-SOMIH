import { randomBytes } from 'node:crypto';

/**
 * The Docker image is built without a database, so pages are prerendered with
 * defaults. Once the server answers and MongoDB is reachable, every cached page is
 * refreshed from the database through /api/revalidate. Retries until it succeeds.
 */
export function refreshPagesAfterStart() {
  // Without a configured secret, use a random one known only to this process.
  process.env.REVALIDATE_SECRET ||= randomBytes(32).toString('hex');
  const base = `http://127.0.0.1:${process.env.PORT || 3000}`;
  let warned = false;

  const attempt = async () => {
    try {
      const health = await fetch(`${base}/api/health`, { cache: 'no-store' });
      if (health.ok) {
        const res = await fetch(`${base}/api/revalidate`, {
          method: 'POST',
          headers: { authorization: `Bearer ${process.env.REVALIDATE_SECRET}` },
        });
        if (res.ok) {
          console.log('[startup] Pages refreshed from the database.');
          return;
        }
      }
    } catch {
      // The server isn't listening yet.
    }
    if (!warned) {
      warned = true;
      console.warn('[startup] Waiting for the database before refreshing pages…');
    }
    setTimeout(attempt, 10_000);
  };

  setTimeout(attempt, 2_000);
}
