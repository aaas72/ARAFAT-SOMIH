import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { siteUrl } from '@/lib/site';

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Rendered per request so SITE_URL comes from the running container, not the build.
  await connection();
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/ar/admin', '/en/admin', '/api/'] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
