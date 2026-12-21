import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { Document, WithId } from 'mongodb';
import { readDb } from './db';
import { contentSchema, type ContentPage, type FieldKey } from './content-schema';
import type { Locale } from './i18n';
import type { Award, Media, Photo, VideoMedia } from './types';

/** Cache tags; admin mutations call updateTag() with these. */
export const tags = {
  photos: 'photos',
  awards: 'awards',
  content: 'content',
} as const;

const iso = (value: unknown) => (value instanceof Date ? value.toISOString() : String(value ?? ''));

export function toPhoto(doc: WithId<Document>): Photo {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    order: doc.order ?? 0,
    title: doc.title,
    category: doc.category,
    description: doc.description,
    image: doc.image,
    exif: { camera: '', lens: '', aperture: '', shutter: '', iso: '', ...doc.exif },
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  };
}

export function toAward(doc: WithId<Document>): Award {
  return {
    id: doc._id.toString(),
    year: doc.year,
    title: doc.title,
    category: doc.category,
    image: doc.image ?? null,
  };
}

export async function getPhotos(): Promise<Photo[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(tags.photos);
  return readDb(
    async (db) => (await db.collection('photos').find().sort({ order: 1, createdAt: -1 }).toArray()).map(toPhoto),
    [],
  );
}

export async function getPhotoBySlug(slug: string): Promise<Photo | null> {
  'use cache';
  cacheLife('hours');
  cacheTag(tags.photos);
  return readDb(async (db) => {
    const doc = await db.collection('photos').findOne({ slug });
    return doc ? toPhoto(doc) : null;
  }, null);
}

export async function getAwards(): Promise<Award[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(tags.awards);
  return readDb(
    async (db) => (await db.collection('awards').find().sort({ year: -1, _id: -1 }).toArray()).map(toAward),
    [],
  );
}

type RawValues = Record<string, unknown>;

export async function getRawContent(page: ContentPage): Promise<RawValues> {
  'use cache';
  cacheLife('hours');
  cacheTag(tags.content);
  return readDb(async (db) => {
    const doc = await db.collection('content').findOne({ page });
    return (doc?.values as RawValues) ?? {};
  }, {});
}

export interface PageContent<P extends ContentPage> {
  /** Text in the requested language, falling back to the schema default. */
  text(key: FieldKey<P>): string;
  image(key: FieldKey<P>): Media | null;
  video(key: FieldKey<P>): VideoMedia | null;
}

export function resolveContent<P extends ContentPage>(page: P, values: RawValues, locale: Locale): PageContent<P> {
  const fields = contentSchema[page].fields as Record<string, { type: string; default?: unknown }>;
  return {
    text(key) {
      const def = fields[key];
      const value = values[key];
      if (!def || def.type === 'image' || def.type === 'video') return '';
      if (def.type === 'text' || def.type === 'textarea') {
        const stored = (value as Record<Locale, string> | undefined)?.[locale];
        return stored?.trim() ? stored : (def.default as Record<Locale, string>)[locale];
      }
      return typeof value === 'string' ? value : (def.default as string);
    },
    image(key) {
      const value = values[key] as Media | undefined;
      return value?.src ? value : null;
    },
    video(key) {
      const value = values[key] as VideoMedia | undefined;
      return value?.src ? value : null;
    },
  };
}

export async function getContent<P extends ContentPage>(page: P, locale: Locale): Promise<PageContent<P>> {
  return resolveContent(page, await getRawContent(page), locale);
}
