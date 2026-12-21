import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { mediaPath } from '@/lib/media';

const types: Record<string, string> = {
  webp: 'image/webp',
  avif: 'image/avif',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

/**
 * Serves uploaded images from UPLOAD_DIR. File names are unique per upload, so they
 * are cached forever. In production Caddy serves /media directly; this route is the
 * fallback and the source for next/image optimisation.
 */
export async function GET(_request: Request, { params }: RouteContext<'/media/[...path]'>) {
  const { path } = await params;
  const file = mediaPath(`/media/${path.map(encodeURIComponent).join('/')}`);
  const type = types[path.at(-1)?.split('.').pop()?.toLowerCase() ?? ''];
  if (!file || !type) return new Response('Not found', { status: 404 });

  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');
    return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
      headers: {
        'Content-Type': type,
        'Content-Length': String(info.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
