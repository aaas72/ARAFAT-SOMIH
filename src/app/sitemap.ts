import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { getPhotos } from '@/lib/data';
import { locales } from '@/lib/i18n';
import { siteUrl } from '@/lib/site';

const alternates = (path: string) => ({
  languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Rendered per request so SITE_URL comes from the running container; the photo list is cached.
  await connection();
  const photos = await getPhotos();
  const pages = [
    { path: '', priority: 1 },
    { path: '/work', priority: 0.9 },
    { path: '/awards', priority: 0.6 },
    { path: '/about', priority: 0.8 },
  ];

  return locales.flatMap((locale) => [
    ...pages.map(({ path, priority }) => ({
      url: `${siteUrl}/${locale}${path}`,
      changeFrequency: 'weekly' as const,
      priority,
      alternates: alternates(path),
    })),
    ...photos.map((photo) => ({
      url: `${siteUrl}/${locale}/work/${photo.slug}`,
      lastModified: photo.updatedAt || undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      images: [`${siteUrl}${photo.image.src}`],
      alternates: alternates(`/work/${photo.slug}`),
    })),
  ]);
}
