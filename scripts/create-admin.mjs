/**
 * Creates an admin account or resets its password (the seed only creates the
 * first one). Pass the values as arguments or through ADMIN_EMAIL / ADMIN_PASSWORD.
 *   docker compose exec app node scripts/create-admin.mjs owner@example.com 'a-long-password'
 */
import { checkCredentials, connect, hashPassword, run } from './lib.mjs';

run(async () => {
  const [emailArg, passwordArg] = process.argv.slice(2);
  const password = passwordArg ?? process.env.ADMIN_PASSWORD;
  const email = checkCredentials(emailArg ?? process.env.ADMIN_EMAIL, password);
  const { client, db } = connect();
  try {
    await client.connect();
    const now = new Date();
    const result = await db.collection('users').updateOne(
      { email },
      { $set: { passwordHash: await hashPassword(password), updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
    console.log(result.upsertedCount ? `Admin account created: ${email}` : `Password updated: ${email}`);
  } finally {
    await client.close();
  }
});
