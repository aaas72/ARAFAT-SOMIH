import 'server-only';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { processAndStore, resolveUploadDir, type MediaFolder } from './image-processing';
import type { Media } from './types';

export const uploadDir = resolveUploadDir();
export const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;

export async function imageFromForm(file: FormDataEntryValue | null, folder: MediaFolder): Promise<Media | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('Image is larger than 30 MB.');
  if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed.');
  return processAndStore(Buffer.from(await file.arrayBuffer()), folder, uploadDir);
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
