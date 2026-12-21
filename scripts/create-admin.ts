/**
 * Creates the admin account, or resets its password.
 *   npm run create-admin -- you@example.com 'a-long-password'
 * or with ADMIN_EMAIL / ADMIN_PASSWORD in the environment.
 */
import { MongoClient } from 'mongodb';
import { hashPassword } from '../src/lib/password';

export async function upsertAdmin(client: MongoClient, email: string, password: string) {
  if (!email.includes('@')) throw new Error('A valid admin email is required.');
  if (password.length < 10) throw new Error('The admin password must be at least 10 characters.');
  const users = client.db(process.env.MONGODB_DB || 'arafat').collection('users');
  await users.updateOne(
    { email: email.toLowerCase() },
    { $set: { passwordHash: await hashPassword(password), updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true },
  );
  console.log(`Admin account ready: ${email.toLowerCase()}`);
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/create-admin.ts');
if (isMain) {
  const [email = process.env.ADMIN_EMAIL ?? '', password = process.env.ADMIN_PASSWORD ?? ''] = process.argv.slice(2);
  const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
  upsertAdmin(client, email, password)
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => client.close());
}
