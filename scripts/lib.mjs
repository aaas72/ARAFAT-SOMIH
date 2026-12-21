// Shared helpers for the maintenance scripts. Plain JavaScript so they run with
// `node` inside the production image, where there is no TypeScript tooling.
import { randomBytes, scrypt as scryptCb } from 'node:crypto';
import { promisify } from 'node:util';
import { MongoClient } from 'mongodb';

const scrypt = promisify(scryptCb);

export function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set.');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  // Same rule as src/lib/db.ts: MONGODB_DB, else the database in the URI, else "arafat".
  const name = process.env.MONGODB_DB || uri.replace(/^mongodb(\+srv)?:\/\/[^/]*\/?/, '').split('?')[0] || 'arafat';
  return { client, db: client.db(name) };
}

/** Same indexes as src/lib/db.ts (which also creates them when the app starts). */
export async function ensureIndexes(db) {
  await Promise.all([
    db.collection('photos').createIndex({ slug: 1 }, { unique: true }),
    db.collection('photos').createIndex({ order: 1, createdAt: -1 }),
    db.collection('awards').createIndex({ year: -1 }),
    db.collection('content').createIndex({ page: 1 }, { unique: true }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('messages').createIndex({ createdAt: -1 }),
  ]);
}

/** Same format as src/lib/password.ts: scrypt$<salt hex>$<key hex> */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

export function checkCredentials(email, password) {
  if (!email || !email.includes('@')) throw new Error('A valid admin email is required (ADMIN_EMAIL).');
  if (!password || password.length < 10) throw new Error('The admin password must be at least 10 characters (ADMIN_PASSWORD).');
  return email.trim().toLowerCase();
}

export async function run(main) {
  try {
    await main();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}
