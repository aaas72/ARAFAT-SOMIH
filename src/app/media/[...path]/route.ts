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
  mp4: 'video/mp4',
  webm: 'video/webm',
};

/** Parses a single "bytes=start-end" range; null means serve the whole file. */
function parseRange(header: string | null, size: number): { start: number; end: number } | 'invalid' | null {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match || (!match[1] && !match[2])) return null;
  let start: number;
  let end: number;
  if (match[1]) {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  } else {
    start = Math.max(size - Number(match[2]), 0);
    end = size - 1;
  }
  return start > end || start >= size ? 'invalid' : { start, end };
}

/**
 * Serves uploaded media from UPLOAD_DIR. File names are unique per upload, so they
 * are cached forever. Range requests are supported, which Safari needs to play video.
 * In production Caddy serves /media directly; this route is the fallback and the
 * source for next/image optimisation.
 */
export async function GET(request: Request, { params }: RouteContext<'/media/[...path]'>) {
  const { path } = await params;
  const file = mediaPath(`/media/${path.map(encodeURIComponent).join('/')}`);
  const type = types[path.at(-1)?.split('.').pop()?.toLowerCase() ?? ''];
  if (!file || !type) return new Response('Not found', { status: 404 });

  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');

    const headers: Record<string, string> = {
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    };
    const range = parseRange(request.headers.get('range'), info.size);
    if (range === 'invalid') {
      return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${info.size}` } });
    }
    const { start, end } = range ?? { start: 0, end: info.size - 1 };
    const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
    headers['Content-Length'] = String(end - start + 1);
    if (range) headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
    return new Response(stream, { status: range ? 206 : 200, headers });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
