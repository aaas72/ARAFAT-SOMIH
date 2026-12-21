/**
 * Fills an empty database with the original site's content and downloads its
 * images into UPLOAD_DIR, so nothing is served from third-party hosts.
 * Safe to run again: collections that already have data are left alone.
 *   npm run seed
 */
import { MongoClient } from 'mongodb';
import { processAndStore } from '../src/lib/image-processing';
import { upsertAdmin } from './create-admin';

const UNSPLASH = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=85&w=2560`;

const photos = [
  {
    slug: 'the-golden-touch',
    order: 1,
    title: { en: 'The Golden Touch', ar: 'اللمسة الذهبية' },
    category: { en: 'Action', ar: 'حركة' },
    description: {
      en: 'Professional capture during a high-intensity match session. Focused on the raw kinetic energy and the decisive moment that defines the beautiful game.',
      ar: 'توثيق احترافي للحظة احتكاك عالية الكثافة، تركز على الطاقة الحركية النقية التي تميز اللعبة الجميلة.',
    },
    exif: { camera: 'Sony A1', lens: '400mm f/2.8 Prime', aperture: 'f/2.8', shutter: '1/4000s', iso: '1600' },
    url: UNSPLASH('photo-1574629810360-7efbbe195018'),
  },
  {
    slug: 'midnight-clash',
    order: 2,
    title: { en: 'Midnight Clash', ar: 'صدام منتصف الليل' },
    category: { en: 'Tactical', ar: 'تكتيكي' },
    description: {
      en: 'Tactical perspective from the high stands, capturing the geometry of movement under artificial floodlights.',
      ar: 'منظور تكتيكي من زاوية علوية، يرصد هندسة التحركات تحت الأضواء الكاشفة في الملاعب.',
    },
    exif: { camera: 'Sony A1', lens: '70-200mm f/2.8', aperture: 'f/2.8', shutter: '1/2000s', iso: '3200' },
    url: UNSPLASH('photo-1575361204480-aadea25e6e68'),
  },
  {
    slug: 'coliseum',
    order: 3,
    title: { en: 'Coliseum', ar: 'الكولوسيوم' },
    category: { en: 'Atmosphere', ar: 'أجواء' },
    description: {
      en: 'The scale of the arena. A wide-angle study of light and architectural dominance.',
      ar: 'هيبة الميدان. دراسة بصرية واسعة النطاق للضوء والهيمنة المعمارية للملاعب.',
    },
    exif: { camera: 'Sony A1', lens: '16-35mm f/2.8', aperture: 'f/8.0', shutter: '1/500s', iso: '400' },
    url: UNSPLASH('photo-1551958219-acbc608c6377'),
  },
];

const awards = [
  {
    year: '2024',
    title: { en: 'INTERNATIONAL EDITORIAL EXCELLENCE', ar: 'التميز التحريري الدولي' },
    category: { en: 'Photo Essay - The Gritty Reality of Training Camp', ar: 'مقال مصور - الواقع القاسي لمعسكر التدريب' },
    url: 'https://res.cloudinary.com/asdev1/image/upload/v1777336480/awards_1_lrgc4b.jpg',
  },
  {
    year: '2023',
    title: { en: 'BRITISH PRESS AWARDS', ar: 'جوائز الصحافة البريطانية' },
    category: { en: 'Sports Photographer of the Year', ar: 'مصور الرياضة لهذا العام' },
    url: UNSPLASH('photo-1574629810360-7efbbe195018'),
  },
  {
    year: '2020',
    title: { en: 'NATIONAL GEOGRAPHIC CAPTURE', ar: 'ناشيونال جيوغرافيك كابتشر' },
    category: { en: 'Nature Meets Sport - Alpine Downhill', ar: 'الطبيعة تلتقي بالرياضة - المنحدرات الألبية' },
    url: UNSPLASH('photo-1551958219-acbc608c6377'),
  },
];

async function download(url: string, folder: 'works' | 'awards' | 'site') {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const media = await processAndStore(Buffer.from(await res.arrayBuffer()), folder);
    console.log(`  ✓ ${media.src}`);
    return media;
  } catch (error) {
    console.warn(`  ✗ ${url}: ${(error as Error).message}`);
    return null;
  }
}

async function main() {
  const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'arafat');
  const now = new Date();

  try {
    if ((await db.collection('photos').countDocuments()) === 0) {
      console.log('Seeding works…');
      for (const { url, ...photo } of photos) {
        const image = await download(url, 'works');
        if (image) await db.collection('photos').insertOne({ ...photo, image, createdAt: now, updatedAt: now });
      }
    } else console.log('Works already present, skipped.');

    if ((await db.collection('awards').countDocuments()) === 0) {
      console.log('Seeding awards…');
      for (const { url, ...award } of awards) {
        await db.collection('awards').insertOne({ ...award, image: await download(url, 'awards'), createdAt: now });
      }
    } else console.log('Awards already present, skipped.');

    const home = await db.collection('content').findOne({ page: 'home' });
    if (!home?.values?.hero_image) {
      console.log('Seeding home hero image…');
      const hero = await download(UNSPLASH('photo-1551958219-acbc608c6377'), 'site');
      if (hero) await db.collection('content').updateOne({ page: 'home' }, { $set: { 'values.hero_image': hero } }, { upsert: true });
    }

    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      await upsertAdmin(client, process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    } else if ((await db.collection('users').countDocuments()) === 0) {
      console.log('No admin yet: set ADMIN_EMAIL and ADMIN_PASSWORD, or run `npm run create-admin -- email password`.');
    }
    console.log('Done. Texts use the built-in defaults until edited in the dashboard.');
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
