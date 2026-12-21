import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import SectionHeader from '@/components/SectionHeader';
import { getDictionary } from '@/dictionaries';
import { getContent, getPhotos } from '@/lib/data';
import { getLocale } from '@/lib/locale';
import { pageMetadata, plain } from '@/lib/seo';
import { siteUrl } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [content, photos] = await Promise.all([getContent('work', locale), getPhotos()]);
  return pageMetadata({
    locale,
    path: '/work',
    title: plain(content.text('meta_title')),
    description: plain(content.text('meta_desc')),
    image: photos[0]?.image,
  });
}

export default async function WorkPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [content, photos] = await Promise.all([getContent('work', locale), getPhotos()]);

  return (
    <main id="main" className="grow bg-background pt-20 lg:pt-[100px]">
      <SectionHeader title={content.text('header_title')} subtitle={content.text('header_subtitle')} meta={content.text('header_meta')} />

      <section className="container mx-auto px-6 pb-16 md:px-12 lg:px-20 lg:pb-section-gap xl:px-32">
        {photos.length === 0 ? (
          <p className="py-24 text-center text-sm tracking-widest text-subtle uppercase">{dict.work.empty}</p>
        ) : (
          <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-gutter">
            {photos.map((photo, i) => (
              <li key={photo.id} className="mb-4 break-inside-avoid lg:mb-gutter">
                <Link
                  href={`/${locale}/work/${photo.slug}`}
                  className="group relative block overflow-hidden bg-panel-2"
                >
                  <Image
                    src={photo.image.src}
                    alt={photo.title[locale]}
                    width={photo.image.width}
                    height={photo.image.height}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    placeholder={photo.image.blurDataURL ? 'blur' : 'empty'}
                    blurDataURL={photo.image.blurDataURL}
                    preload={i < 2}
                    loading={i < 6 ? 'eager' : 'lazy'}
                    className="h-auto w-full object-cover transition-transform duration-700 ease-out lg:group-hover:scale-105"
                  />
                  <span className="pointer-events-none absolute inset-0 border border-fg/10 transition-colors duration-300 lg:group-hover:border-primary-container" />
                  <span className="absolute end-4 bottom-4 max-w-[calc(100%-2rem)] truncate bg-background/90 px-4 py-2 text-[11px] font-black tracking-widest text-fg uppercase transition-opacity lg:end-6 lg:bottom-6 lg:max-w-[calc(100%-3rem)] lg:px-6 lg:py-3 lg:text-body-md lg:opacity-0 lg:group-hover:opacity-100">
                    {photo.title[locale]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: plain(content.text('meta_title')),
          url: `${siteUrl}/${locale}/work`,
          inLanguage: locale,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: photos.map((photo, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: `${siteUrl}/${locale}/work/${photo.slug}`,
              name: photo.title[locale],
            })),
          },
        }}
      />
    </main>
  );
}
