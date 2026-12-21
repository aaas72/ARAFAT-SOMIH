/**
 * Public origin of the site, used for canonical URLs, sitemap and Open Graph. Read at
 * runtime: pages prerendered during the image build are refreshed after start.
 */
export const siteUrl = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const siteName = { en: 'ARAFAT SOMIH', ar: 'عرفات سميح' } as const;
