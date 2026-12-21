import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { processAndStore, resolveUploadDir, type MediaFolder } from './image-processing';
import type { Media, VideoMedia } from './types';

export const uploadDir = resolveUploadDir();
export const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;

export async function imageFromForm(file: FormDataEntryValue | null, folder: MediaFolder): Promise<Media | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('Image is larger than 30 MB.');
  if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed.');
  return processAndStore(Buffer.from(await file.arrayBuffer()), folder, uploadDir);
}

export const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

/** Checks the container's signature rather than trusting the browser's MIME type. */
function videoFormat(data: Buffer): 'mp4' | 'webm' | null {
  if (data.length > 12 && data.toString('latin1', 4, 8) === 'ftyp') return 'mp4';
  if (data.length > 4 && data.readUInt32BE(0) === 0x1a45dfa3) return 'webm';
  return null;
}

/** Stores an uploaded web video as is (no re-encoding) in UPLOAD_DIR/site. */
export async function videoFromForm(file: FormDataEntryValue | null, format: 'mp4' | 'webm'): Promise<VideoMedia | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_VIDEO_BYTES) throw new Error('Video is larger than 25 MB.');
  const data = Buffer.from(await file.arrayBuffer());
  if (videoFormat(data) !== format) throw new Error(`Please upload an ${format.toUpperCase()} video.`);
  const name = `${Date.now()}-${randomBytes(5).toString('hex')}.${format}`;
  await mkdir(path.join(uploadDir, 'site'), { recursive: true });
  await writeFile(path.join(uploadDir, 'site', name), data);
  return { src: `/media/site/${name}`, type: format === 'mp4' ? 'video/mp4' : 'video/webm', size: data.length };
}

/** Resolves a /media/... URL to a file inside uploadDir, or null if it escapes it. */
export function mediaPath(src: string): string | null {
  if (!src.startsWith('/media/')) return null;
  let rel: string;
  try {
    rel = decodeURIComponent(src.slice('/media/'.length));
  } catch {
    return null;
  }
  const file = path.resolve(uploadDir, rel);
  return file.startsWith(uploadDir + path.sep) ? file : null;
}

export async function deleteImage(media: Pick<Media, 'src'> | null | undefined) {
  const file = media?.src ? mediaPath(media.src) : null;
  if (file) await unlink(file).catch(() => undefined);
}
