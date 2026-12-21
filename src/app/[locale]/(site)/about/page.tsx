import type { Metadata } from 'next';
import Image from 'next/image';
import { Camera, Focus, HardDrive, Zap, type LucideIcon } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import JsonLd from '@/components/JsonLd';
import RichText from '@/components/RichText';
import { getDictionary } from '@/dictionaries';
import { getAwards, getContent } from '@/lib/data';
import { getLocale } from '@/lib/locale';
import { pageMetadata, plain } from '@/lib/seo';
import { siteName, siteUrl } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [about, home] = await Promise.all([getContent('about', locale), getContent('home', locale)]);
  return pageMetadata({
    locale,
    path: '/about',
    title: plain(about.text('meta_title')),
    description: plain(about.text('meta_desc')),
    // Until a portrait is uploaded, share previews use the home hero image.
    image: about.image('profile_image') ?? home.image('hero_image'),
    type: 'profile',
  });
}

const gear: { key: 'arsenal_1' | 'arsenal_2' | 'arsenal_3' | 'arsenal_4'; icon: LucideIcon }[] = [
  { key: 'arsenal_1', icon: Camera },
  { key: 'arsenal_2', icon: Focus },
  { key: 'arsenal_3', icon: Zap },
  { key: 'arsenal_4', icon: HardDrive },
];

const bigLink =
  'font-display block max-w-full text-4xl leading-[0.85] font-black tracking-tighter break-words text-secondary-fixed uppercase transition-all hover:text-highlight lg:text-[80px] ltr:hover:translate-x-4 rtl:hover:-translate-x-4';

export default async function AboutPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [about, common, awards] = await Promise.all([getContent('about', locale), getContent('common', locale), getAwards()]);
  const portrait = about.image('profile_image');
  const paragraphs = about.text('bio_text').split(/\n\s*\n/).filter(Boolean);
  const email = common.text('contact_email');
  const phone = common.text('contact_phone');
  const instagram = common.text('social_instagram');
  const facebook = common.text('social_facebook');

  return (
    <main id="main" className="grow pt-32 pb-section-gap">
      <section className="relative mx-auto flex max-w-7xl flex-col items-start gap-12 px-gutter py-16 md:flex-row lg:gap-20 lg:py-32">
        <div className="relative aspect-[4/5] w-full overflow-hidden border border-fg/5 bg-panel-2 shadow-2xl md:w-5/12">
          {portrait ? (
            <Image
              src={portrait.src}
              alt={dict.about.portraitAlt}
              fill
              preload
              sizes="(min-width: 768px) 40vw, 100vw"
              placeholder={portrait.blurDataURL ? 'blur' : 'empty'}
              blurDataURL={portrait.blurDataURL}
              className="scale-105 object-cover object-center contrast-[1.2] grayscale"
            />
          ) : (
            <div className="flex h-full items-center justify-center opacity-20">
              <Camera size={64} className="text-accent" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 border border-fg/20" />
        </div>

        <div className="relative z-10 flex w-full flex-col justify-center border-s border-fg/5 bg-surface-container-low px-8 py-16 md:w-1/2 md:px-16 md:py-24">
          <h1 className="font-display mb-12 text-5xl leading-[0.85] font-black tracking-tighter break-words text-primary uppercase lg:text-[clamp(3rem,6vw,90px)]">
            <RichText text={about.text('header_title')} />
          </h1>

          <div className="mb-16 space-y-6">
            {paragraphs.map((para, i) => (
              <p key={i} className={`${i === 0 ? 'text-lg font-bold lg:text-xl' : 'text-sm font-medium lg:text-[15px]'} leading-relaxed text-muted`}>
                {para}
              </p>
            ))}
          </div>

          <div className="mt-12 border-t border-fg/10 pt-8">
            <h2 className="mb-6 text-label-caps font-bold tracking-widest text-surface-tint uppercase">{about.text('arsenal_title')}</h2>
            <ul className="grid grid-cols-2 gap-6">
              {gear.map(({ key, icon: Icon }) =>
                about.text(key) ? (
                  <li key={key} className="flex items-center gap-4">
                    <Icon aria-hidden size={24} className="shrink-0 text-on-surface-variant" />
                    <span className="text-body-md text-on-surface">{about.text(key)}</span>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto mt-section-gap grid max-w-7xl grid-cols-1 items-start gap-gutter px-gutter lg:grid-cols-12">
        <div className="lg:col-span-5 lg:col-start-1">
          <h2 className="font-display mb-16 text-4xl leading-[0.9] font-black tracking-tighter text-primary uppercase lg:text-[70px]">
            <RichText text={about.text('contact_title')} />
          </h2>
          <div className="mt-16 flex flex-col gap-6 lg:gap-10">
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer me" className={bigLink}>Instagram</a>}
            {facebook && <a href={facebook} target="_blank" rel="noopener noreferrer me" className={bigLink}>Facebook</a>}
            {email && <a href={`mailto:${email}`} className={bigLink}>{dict.about.email}</a>}
            {phone && <a href={`https://wa.me/${phone.replace(/[^\d]/g, '')}`} target="_blank" rel="noopener noreferrer" className={bigLink}>WhatsApp</a>}
          </div>
        </div>

        <div className="group relative mt-16 bg-surface-container-high p-8 md:p-12 lg:col-span-6 lg:col-start-7 lg:mt-0">
          <div className="pointer-events-none absolute inset-0 border border-fg/10 transition-colors duration-300 group-focus-within:border-primary-container" />
          <ContactForm t={dict.about.form} />
        </div>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: `${siteUrl}/${locale}/about`,
          inLanguage: locale,
          mainEntity: {
            '@type': 'Person',
            '@id': `${siteUrl}/#person`,
            name: siteName[locale],
            jobTitle: dict.role,
            description: plain(paragraphs[0] ?? ''),
            ...(portrait && { image: `${siteUrl}${portrait.src}` }),
            award: awards.map((a) => `${a.title[locale]} (${a.year})`),
          },
        }}
      />
    </main>
  );
}
