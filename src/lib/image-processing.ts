import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type { Media } from './types';

export type MediaFolder = 'works' | 'awards' | 'site';

const MAX_EDGE = 2560;

export const resolveUploadDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || 'uploads');

/**
 * Normalises an image: applies EXIF rotation, strips metadata (GPS etc.), caps the
 * long edge at 2560px and stores it as WebP with a tiny blur placeholder. next/image
 * then serves AVIF/WebP at the exact size each screen needs.
 */
export async function processAndStore(input: Buffer, folder: MediaFolder, uploadDir = resolveUploadDir()): Promise<Media> {
  const { data, info } = await sharp(input, { failOn: 'error' })
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const blur = await sharp(data).resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer();

  const name = `${Date.now()}-${randomBytes(5).toString('hex')}.webp`;
  await mkdir(path.join(uploadDir, folder), { recursive: true });
  await writeFile(path.join(uploadDir, folder, name), data);

  return {
    src: `/media/${folder}/${name}`,
    width: info.width,
    height: info.height,
    blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
  };
}
