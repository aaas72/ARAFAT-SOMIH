import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Aperture, ArrowLeft, Camera, Focus, Gauge, Timer, type LucideIcon } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { getDictionary } from '@/dictionaries';
import { getPhotoBySlug, getPhotos } from '@/lib/data';
import type { Locale } from '@/lib/i18n';
import { getLocale } from '@/lib/locale';
import { pageMetadata } from '@/lib/seo';
import { siteName, siteUrl } from '@/lib/site';
import type { Exif } from '@/lib/types';

export async function generateStaticParams() {
  const photos = await getPhotos();
  // Cache Components needs at least one value. With no photos (or no database during a
  // Docker build) the placeholder resolves to the not-found page; real slugs render on demand.
  if (photos.length === 0) return [{ slug: '__placeholder__' }];
  return photos.map((photo) => ({ slug: photo.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[locale]/work/[slug]'>): Promise<Metadata> {
  const locale = await getLocale();
  const { slug } = await params;
  const photo = await getPhotoBySlug(slug);
  if (!photo) return { title: getDictionary(locale).work.detail.notFound, robots: { index: false } };
  return pageMetadata({
    locale,
    path: `/work/${photo.slug}`,
    title: photo.title[locale],
    description: photo.description[locale] || `${photo.category[locale]} — ${siteName[locale]}`,
    image: photo.image,
    imageAlt: photo.title[locale],
    type: 'article',
  });
}

const exifFields: { key: keyof Exif; icon: LucideIcon }[] = [
  { key: 'camera', icon: Camera },
  { key: 'lens', icon: Focus },
  { key: 'aperture', icon: Aperture },
  { key: 'shutter', icon: Timer },
  { key: 'iso', icon: Gauge },
];

export default async function PhotoPage({ params }: PageProps<'/[locale]/work/[slug]'>) {
  const locale = await getLocale();
  return (
    <Suspense fallback={<PhotoSkeleton />}>
      {params.then(({ slug }) => (
        <PhotoDetail locale={locale} slug={slug} />
      ))}
    </Suspense>
  );
}

async function PhotoDetail({ locale, slug }: { locale: Locale; slug: string }) {
  const photo = await getPhotoBySlug(slug);
  if (!photo) notFound();

  const t = getDictionary(locale).work.detail;
  const title = photo.title[locale];
  const exif = exifFields.filter(({ key }) => photo.exif[key]);
  const url = `${siteUrl}/${locale}/work/${photo.slug}`;

  return (
    <main id="main" className="flex min-h-screen w-full flex-col bg-background pt-20 lg:flex-row lg:pt-0">
      <section className="relative order-1 h-[50vh] w-full overflow-hidden border-b-2 border-primary-container bg-ink lg:sticky lg:top-0 lg:h-screen lg:w-3/4 lg:border-e-2 lg:border-b-0">
        {photo.image.blurDataURL && (
          // The blur placeholder doubles as the ambient background: no extra download.
          <div
            aria-hidden
            className="absolute inset-0 z-0 scale-110 bg-cover bg-center opacity-40 blur-xl contrast-150 grayscale"
            style={{ backgroundImage: `url(${photo.image.blurDataURL})` }}
          />
        )}
        <div className="absolute inset-0 z-10 p-4 lg:p-12">
          <div className="animate-fade-in relative h-full w-full">
            <Image
              src={photo.image.src}
              alt={title}
              fill
              preload
              sizes="(min-width: 1024px) 75vw, 100vw"
              placeholder={photo.image.blurDataURL ? 'blur' : 'empty'}
              blurDataURL={photo.image.blurDataURL}
              style={{ objectFit: 'contain' }}
              className="drop-shadow-[0_0_50px_rgba(0,0,0,0.8)]"
            />
          </div>
        </div>
      </section>

      <aside className="order-2 flex w-full flex-col border-s border-white/5 bg-panel-2 p-8 lg:w-1/4 lg:overflow-y-auto lg:p-10">
        <nav className="mb-12 lg:mb-16">
          <Link
            href={`/${locale}/work`}
            className="group mt-4 inline-flex items-center gap-3 border border-white/10 bg-white/5 px-6 py-3 text-[10px] font-bold tracking-widest text-white uppercase backdrop-blur-sm transition-all duration-300 hover:border-primary-container hover:text-primary-container lg:mt-16"
          >
            <ArrowLeft size={14} className="rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        </nav>

        <header className="mb-10">
          <p className="mb-3 text-[10px] font-bold tracking-[0.3em] text-primary-container uppercase">{photo.category[locale]}</p>
          <h1 className="font-display animate-fade-up mb-5 border-s-4 border-primary-container ps-5 text-3xl leading-tight tracking-tighter text-white uppercase lg:text-4xl">
            {title}
          </h1>
          {photo.description[locale] && <p className="text-sm leading-relaxed text-gray-400 opacity-80 lg:text-body-md">{photo.description[locale]}</p>}
        </header>

        <div className="relative mb-12 h-px w-full bg-white/10">
          <div className="absolute start-0 top-0 h-px w-12 bg-primary-container" />
        </div>

        {exif.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-6 text-[10px] font-bold tracking-[0.3em] text-gray-600 uppercase">{t.metadataTitle}</h2>
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">
              {exif.map(({ key, icon: Icon }, i) => (
                <div
                  key={key}
                  className={`flex flex-col items-start gap-1.5 border border-white/5 bg-white/[0.02] p-4 transition-colors hover:border-white/20 ${
                    i === exif.length - 1 && exif.length % 2 === 1 ? 'col-span-2 lg:col-span-1 xl:col-span-2' : ''
                  }`}
                >
                  <Icon aria-hidden size={18} className="text-primary-container" />
                  <dt className="text-[9px] font-bold tracking-widest text-gray-500 uppercase">{t.labels[key]}</dt>
                  <dd className="text-xs font-black text-white uppercase" dir="ltr">{photo.exif[key]}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </aside>

      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Photograph',
            name: title,
            description: photo.description[locale],
            genre: photo.category[locale],
            url,
            inLanguage: locale,
            creator: { '@type': 'Person', '@id': `${siteUrl}/#person`, name: siteName[locale] },
            copyrightHolder: { '@id': `${siteUrl}/#person` },
            image: {
              '@type': 'ImageObject',
              contentUrl: `${siteUrl}${photo.image.src}`,
              width: photo.image.width,
              height: photo.image.height,
              caption: title,
              creditText: siteName[locale],
              creator: { '@type': 'Person', name: siteName[locale] },
              copyrightNotice: `© ${siteName[locale]}`,
              ...(photo.exif.camera && {
                exifData: exifFields
                  .filter(({ key }) => photo.exif[key])
                  .map(({ key }) => ({ '@type': 'PropertyValue', name: key, value: photo.exif[key] })),
              }),
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: siteName[locale], item: `${siteUrl}/${locale}` },
              { '@type': 'ListItem', position: 2, name: getDictionary(locale).nav.work, item: `${siteUrl}/${locale}/work` },
              { '@type': 'ListItem', position: 3, name: title, item: url },
            ],
          },
        ]}
      />
    </main>
  );
}

function PhotoSkeleton() {
  return (
    <main className="flex min-h-screen w-full flex-col bg-background pt-20 lg:flex-row lg:pt-0">
      <div className="h-[50vh] w-full animate-pulse bg-ink lg:h-screen lg:w-3/4" />
      <div className="w-full bg-panel-2 p-8 lg:w-1/4 lg:p-10">
        <div className="mt-28 h-10 w-3/4 animate-pulse bg-white/5" />
        <div className="mt-6 h-20 w-full animate-pulse bg-white/5" />
      </div>
    </main>
  );
}
