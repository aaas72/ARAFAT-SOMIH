import 'server-only';
import { MongoClient, type Db } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
/** MONGODB_DB, else the database named in the URI (mongodb://host:27017/<name>), else "arafat". */
const dbName = process.env.MONGODB_DB || uri.replace(/^mongodb(\+srv)?:\/\/[^/]*\/?/, '').split('?')[0] || 'arafat';

const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

type Cache = { client?: Promise<MongoClient>; indexes?: Promise<void>; buildOffline?: boolean };
const globalCache = globalThis as unknown as { __mongo?: Cache };
const cache: Cache = (globalCache.__mongo ??= {});

function connect() {
  cache.client ??= new MongoClient(uri, {
    serverSelectionTimeoutMS: isBuild ? 4000 : 10000,
    maxPoolSize: 10,
  })
    .connect()
    .catch((error) => {
      cache.client = undefined;
      throw error;
    });
  return cache.client;
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection('photos').createIndex({ slug: 1 }, { unique: true }),
    db.collection('photos').createIndex({ order: 1, createdAt: -1 }),
    db.collection('awards').createIndex({ year: -1 }),
    db.collection('content').createIndex({ page: 1 }, { unique: true }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('messages').createIndex({ createdAt: -1 }),
  ]);
}

export async function getDb(): Promise<Db> {
  const db = (await connect()).db(dbName);
  cache.indexes ??= ensureIndexes(db).catch((error) => {
    cache.indexes = undefined;
    throw error;
  });
  await cache.indexes;
  return db;
}

/**
 * Runs a read against the database. During `next build` the database may not be
 * reachable (e.g. inside a Docker build); then the fallback is used and the page is
 * refreshed after deploy through /api/revalidate. At runtime errors are thrown so
 * that bad data is never cached.
 */
export async function readDb<T>(read: (db: Db) => Promise<T>, fallback: T): Promise<T> {
  if (isBuild && cache.buildOffline) return fallback;
  try {
    return await read(await getDb());
  } catch (error) {
    if (!isBuild) throw error;
    if (!cache.buildOffline) {
      console.warn('[db] MongoDB unreachable during build, prerendering with defaults.');
    }
    cache.buildOffline = true;
    return fallback;
  }
}

/** Round trip to MongoDB for the health check; rejects after `timeoutMs`. */
export async function pingDb(timeoutMs: number) {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('MongoDB ping timed out')), timeoutMs);
  });
  try {
    await Promise.race([getDb().then((db) => db.command({ ping: 1 })), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
