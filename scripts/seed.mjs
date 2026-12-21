/**
 * Prepares a database. Safe to run any number of times.
 *   - creates the indexes
 *   - creates the owner account from ADMIN_EMAIL / ADMIN_PASSWORD, only if there is no user yet
 *   - with --demo only: adds sample works, an award and a hero image, only to empty collections
 *
 *   docker compose exec app node scripts/seed.mjs
 *   docker compose exec app node scripts/seed.mjs --demo     (never on the live site)
 */
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { checkCredentials, connect, ensureIndexes, hashPassword, run } from './lib.mjs';

const demo = process.argv.includes('--demo');

async function createOwner(db) {
  const users = db.collection('users');
  if ((await users.countDocuments()) > 0) {
    console.log('Owner account: a user already exists, nothing changed.');
    return;
  }
  if (!process.env.ADMIN_EMAIL && !process.env.ADMIN_PASSWORD) {
    console.log('Owner account: ADMIN_EMAIL and ADMIN_PASSWORD are not set, skipped.');
    return;
  }
  const email = checkCredentials(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  const now = new Date();
  await users.insertOne({ email, passwordHash: await hashPassword(process.env.ADMIN_PASSWORD), createdAt: now, updatedAt: now });
  console.log(`Owner account created: ${email}`);
}

/* ───────────── Demo content (--demo) ───────────── */

/** A generated gradient image stored like an upload: nothing is downloaded. */
async function demoImage(folder, [from, to]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1350">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`;
  const { data, info } = await sharp(Buffer.from(svg)).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const blur = await sharp(data).resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer();
  const dir = path.resolve(process.env.UPLOAD_DIR || 'uploads', folder);
  const name = `${Date.now()}-${randomBytes(5).toString('hex')}.webp`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), data);
  return {
    src: `/media/${folder}/${name}`,
    width: info.width,
    height: info.height,
    blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
  };
}

const exif = { camera: 'Sony A1', lens: '70-200mm f/2.8', aperture: 'f/2.8', shutter: '1/2000s', iso: '1600' };
const demoPhotos = [
  { slug: 'the-golden-touch', title: { en: 'The Golden Touch', ar: 'اللمسة الذهبية' }, category: { en: 'Action', ar: 'حركة' }, colors: ['#0f3d0a', '#39ff14'] },
  { slug: 'midnight-clash', title: { en: 'Midnight Clash', ar: 'صدام منتصف الليل' }, category: { en: 'Tactical', ar: 'تكتيكي' }, colors: ['#0a0a0b', '#1f5f14'] },
  { slug: 'coliseum', title: { en: 'Coliseum', ar: 'الكولوسيوم' }, category: { en: 'Atmosphere', ar: 'أجواء' }, colors: ['#131314', '#4a4a52'] },
];
const demoAwards = [
  { year: '2024', title: { en: 'Sample award', ar: 'جائزة تجريبية' }, category: { en: 'Demo content', ar: 'محتوى تجريبي' }, colors: ['#131314', '#22a800'] },
];

async function addDemoContent(db) {
  const now = new Date();
  if ((await db.collection('photos').countDocuments()) === 0) {
    for (const [i, { colors, ...photo }] of demoPhotos.entries()) {
      await db.collection('photos').insertOne({
        ...photo,
        description: { en: 'Demo work. Replace it from the dashboard.', ar: 'عمل تجريبي. استبدله من لوحة التحكم.' },
        exif,
        order: i + 1,
        image: await demoImage('works', colors),
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`Demo: ${demoPhotos.length} works added.`);
  } else console.log('Demo: works already present, skipped.');

  if ((await db.collection('awards').countDocuments()) === 0) {
    for (const { colors, ...award } of demoAwards) {
      await db.collection('awards').insertOne({ ...award, image: await demoImage('awards', colors), createdAt: now });
    }
    console.log(`Demo: ${demoAwards.length} award added.`);
  } else console.log('Demo: awards already present, skipped.');

  const home = await db.collection('content').findOne({ page: 'home' });
  if (!home?.values?.hero_image) {
    const hero = await demoImage('site', ['#0a0a0b', '#1a3d12']);
    await db.collection('content').updateOne({ page: 'home' }, { $set: { 'values.hero_image': hero } }, { upsert: true });
    console.log('Demo: hero image added.');
  }
}

run(async () => {
  const { client, db } = connect();
  try {
    await client.connect();
    await ensureIndexes(db);
    console.log('Indexes ready.');
    await createOwner(db);
    if (demo) await addDemoContent(db);
    if (demo) console.log('Restart the app container (or wait for the hourly refresh) to see the demo content.');
  } finally {
    await client.close();
  }
});
