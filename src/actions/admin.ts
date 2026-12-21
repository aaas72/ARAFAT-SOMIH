'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { refresh, updateTag } from 'next/cache';
import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { createSession, destroySession, requireAdmin } from '@/lib/auth';
import { contentSchema, isContentPage } from '@/lib/content-schema';
import { tags } from '@/lib/data';
import { getDb } from '@/lib/db';
import { isLocale } from '@/lib/i18n';
import { deleteImage, imageFromForm, videoFromForm } from '@/lib/media';
import { verifyPassword } from '@/lib/password';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { slugify } from '@/lib/slug';
import type { Media } from '@/lib/types';

export type ActionResult = { ok: true } | { ok: false; error: string };
export type LoginState = { error?: 'invalid' | 'limited' };

const str = (formData: FormData, key: string, max = 5000) => String(formData.get(key) ?? '').trim().slice(0, max);
const objectId = (id: string) => {
  if (!ObjectId.isValid(id)) throw new Error('Invalid id');
  return new ObjectId(id);
};
/** Uploads are heavy for a small server: cap them per address even for the admin. */
async function limitUploads() {
  if (!rateLimit(`upload:${clientIp(await headers())}`, 60, 10 * 60 * 1000)) {
    throw new Error('Too many uploads. Try again in a few minutes.');
  }
}
const fail = (error: unknown): ActionResult => ({ ok: false, error: error instanceof Error ? error.message : 'Error' });

/* ───────────── Auth ───────────── */

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 5, 15 * 60 * 1000)) return { error: 'limited' };

  const email = str(formData, 'email', 200).toLowerCase();
  const password = String(formData.get('password') ?? '');
  const user = email ? await (await getDb()).collection('users').findOne({ email }) : null;
  if (!user || !(await verifyPassword(password, user.passwordHash))) return { error: 'invalid' };

  await createSession(email);
  const locale = str(formData, 'locale');
  redirect(`/${isLocale(locale) ? locale : 'ar'}/admin`);
}

export async function logout(formData: FormData) {
  await destroySession();
  const locale = str(formData, 'locale');
  redirect(`/${isLocale(locale) ? locale : 'ar'}/admin`);
}

/* ───────────── Photos ───────────── */

const photoSchema = z.object({
  title: z.object({ ar: z.string().min(1).max(200), en: z.string().min(1).max(200) }),
  category: z.object({ ar: z.string().max(100), en: z.string().max(100) }),
  description: z.object({ ar: z.string().max(3000), en: z.string().max(3000) }),
  exif: z.object({
    camera: z.string().max(100),
    lens: z.string().max(100),
    aperture: z.string().max(30),
    shutter: z.string().max(30),
    iso: z.string().max(30),
  }),
  order: z.coerce.number().int().min(0).max(100000),
});

async function uniqueSlug(base: string) {
  const photos = (await getDb()).collection('photos');
  let slug = base;
  for (let i = 2; await photos.findOne({ slug }, { projection: { _id: 1 } }); i++) slug = `${base}-${i}`;
  return slug;
}

export async function savePhoto(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    await limitUploads();
    const data = photoSchema.parse({
      title: { ar: str(formData, 'title.ar'), en: str(formData, 'title.en') },
      category: { ar: str(formData, 'category.ar'), en: str(formData, 'category.en') },
      description: { ar: str(formData, 'description.ar'), en: str(formData, 'description.en') },
      exif: {
        camera: str(formData, 'camera'),
        lens: str(formData, 'lens'),
        aperture: str(formData, 'aperture'),
        shutter: str(formData, 'shutter'),
        iso: str(formData, 'iso'),
      },
      order: formData.get('order') || 0,
    });

    const photos = (await getDb()).collection('photos');
    const id = str(formData, 'id');
    const existing = id ? await photos.findOne({ _id: objectId(id) }) : null;
    if (id && !existing) throw new Error('Not found');

    const image = await imageFromForm(formData.get('image'), 'works');
    if (!existing && !image) throw new Error('Image is required.');
    const now = new Date();

    if (existing) {
      // The slug is kept on edit so published links and search results keep working.
      await photos.updateOne({ _id: existing._id }, { $set: { ...data, ...(image && { image }), updatedAt: now } });
      if (image) await deleteImage(existing.image);
    } else {
      await photos.insertOne({ ...data, slug: await uniqueSlug(slugify(data.title.en)), image, createdAt: now, updatedAt: now });
    }
    updateTag(tags.photos);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function deletePhoto(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const photos = (await getDb()).collection('photos');
    const doc = await photos.findOneAndDelete({ _id: objectId(id) });
    await deleteImage(doc?.image);
    updateTag(tags.photos);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

/* ───────────── Awards ───────────── */

const awardSchema = z.object({
  year: z.string().min(1).max(20),
  title: z.object({ ar: z.string().min(1).max(300), en: z.string().min(1).max(300) }),
  category: z.object({ ar: z.string().max(300), en: z.string().max(300) }),
});

export async function saveAward(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    await limitUploads();
    const data = awardSchema.parse({
      year: str(formData, 'year'),
      title: { ar: str(formData, 'title.ar'), en: str(formData, 'title.en') },
      category: { ar: str(formData, 'category.ar'), en: str(formData, 'category.en') },
    });
    const awards = (await getDb()).collection('awards');
    const id = str(formData, 'id');
    const existing = id ? await awards.findOne({ _id: objectId(id) }) : null;
    if (id && !existing) throw new Error('Not found');

    const image = await imageFromForm(formData.get('image'), 'awards');
    const remove = formData.get('image.remove') === 'on';

    if (existing) {
      const nextImage = image ?? (remove ? null : existing.image ?? null);
      await awards.updateOne({ _id: existing._id }, { $set: { ...data, image: nextImage, updatedAt: new Date() } });
      if (image || remove) await deleteImage(existing.image);
    } else {
      await awards.insertOne({ ...data, image: image ?? null, createdAt: new Date() });
    }
    updateTag(tags.awards);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteAward(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const doc = await (await getDb()).collection('awards').findOneAndDelete({ _id: objectId(id) });
    await deleteImage(doc?.image);
    updateTag(tags.awards);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

/* ───────────── Site text ───────────── */

export async function saveContent(page: string, formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    await limitUploads();
    if (!isContentPage(page)) throw new Error('Unknown page');

    const content = (await getDb()).collection('content');
    const current = ((await content.findOne({ page }))?.values ?? {}) as Record<string, unknown>;
    const set: Record<string, unknown> = {};
    const unset: Record<string, ''> = {};
    const oldImages: Media[] = [];

    for (const [key, def] of Object.entries(contentSchema[page].fields)) {
      const path = `values.${key}`;
      if (def.type === 'text' || def.type === 'textarea') {
        set[path] = { ar: str(formData, `${key}.ar`), en: str(formData, `${key}.en`) };
      } else if (def.type === 'image') {
        const image = await imageFromForm(formData.get(key), 'site');
        const old = current[key] as Media | undefined;
        if (image) {
          set[path] = image;
          if (old) oldImages.push(old);
        } else if (formData.get(`${key}.remove`) === 'on') {
          unset[path] = '';
          if (old) oldImages.push(old);
        }
      } else if (def.type === 'video') {
        const video = await videoFromForm(formData.get(key), def.format);
        const old = current[key] as Media | undefined;
        if (video) {
          set[path] = video;
          if (old) oldImages.push(old);
        } else if (formData.get(`${key}.remove`) === 'on') {
          unset[path] = '';
          if (old) oldImages.push(old);
        }
      } else {
        const value = str(formData, key, 500);
        if (def.type === 'number' && value && !(Number.isFinite(Number(value)) && Number(value) >= 0)) {
          throw new Error(`${def.label.en}: must be a number`);
        }
        if (def.type === 'url' && value && !/^https?:\/\//i.test(value)) throw new Error(`${def.label.en}: must start with https://`);
        if (def.type === 'email' && value && !z.email().safeParse(value).success) throw new Error(`${def.label.en}: invalid email`);
        set[path] = value;
      }
    }

    await content.updateOne(
      { page },
      { $set: { ...set, updatedAt: new Date() }, ...(Object.keys(unset).length && { $unset: unset }) },
      { upsert: true },
    );
    await Promise.all(oldImages.map(deleteImage));
    updateTag(tags.content);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

/* ───────────── Messages ───────────── */

export async function setMessageRead(id: string, read: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    await (await getDb()).collection('messages').updateOne({ _id: objectId(id) }, { $set: { read } });
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await (await getDb()).collection('messages').deleteOne({ _id: objectId(id) });
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}
