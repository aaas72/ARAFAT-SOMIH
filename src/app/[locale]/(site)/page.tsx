import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import HeroVideo from '@/components/HeroVideo';
import RichText from '@/components/RichText';
import { getContent } from '@/lib/data';
import { getLocale } from '@/lib/locale';
import { pageMetadata, plain } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const home = await getContent('home', locale);
  return pageMetadata({
    locale,
    path: '',
    title: plain(home.text('meta_title')),
    description: plain(home.text('meta_desc')),
    image: home.image('hero_image'),
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const locale = await getLocale();
  const home = await getContent('home', locale);
  const hero = home.image('hero_image');
  // MP4 first: H.264 decodes everywhere, while some GPUs fail on VP9 and a decode error
  // does not fall through to the next <source>. WebM is the fallback.
  const videos = [home.video('hero_video'), home.video('hero_video_webm')].filter((v) => v !== null);
  const loopFrom = Number(home.text('hero_video_loop')) || 0;
  const isRTL = locale === 'ar';

  return (
    <main id="main" className="grow">
      <section className="relative h-svh min-h-[560px] w-full overflow-hidden bg-ink">
        {(hero || videos.length > 0) && (
          <div className="animate-hero-zoom absolute inset-0 z-0">
            {hero && (
              <Image
                src={hero.src}
                alt=""
                fill
                preload
                sizes="100vw"
                placeholder={hero.blurDataURL ? 'blur' : 'empty'}
                blurDataURL={hero.blurDataURL}
                className="object-cover object-center mix-blend-luminosity"
              />
            )}
            <HeroVideo sources={videos} loopFrom={loopFrom} className="mix-blend-luminosity" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
          </div>
        )}

        <div className="absolute inset-0 z-10 px-6 md:px-12 lg:px-20 xl:px-32">
          <div className={`container mx-auto flex h-full flex-col justify-start pb-32 ${isRTL ? 'pt-28 md:pt-32 lg:pt-36' : 'pt-32 md:pt-40 lg:pt-44'}`}>
            <h1 className="font-display animate-fade-down m-0 p-0 text-[15vw] leading-[0.9] font-black tracking-tighter text-fg uppercase mix-blend-difference light:mix-blend-normal select-none [animation-delay:200ms] md:text-[12vw] lg:text-8xl lg:leading-[0.8]">
              {home.text('hero_title')}
              <br />
              <span className="animate-fade-in text-highlight [animation-delay:1s]">{home.text('hero_highlight')}</span>
              <br />
              {home.text('hero_suffix')}
            </h1>
            <p className="animate-fade-down mt-6 max-w-lg text-sm leading-relaxed font-light tracking-[0.2em] text-muted uppercase light:font-normal light:text-fg/80 [animation-delay:400ms] md:mt-8 md:text-lg lg:text-xl lg:tracking-widest">
              <RichText text={home.text('hero_subtext')} highlightClass="font-bold text-fg" />
            </p>
          </div>
        </div>

        <div className="animate-fade-up absolute inset-x-0 bottom-10 z-20 px-6 [animation-delay:1.2s] md:px-12 lg:bottom-20 lg:px-20 xl:px-32">
          <div className="container mx-auto flex justify-center lg:justify-end">
            <Link
              href={`/${locale}/work`}
              className="group shadow-brutalist flex w-full items-center justify-center gap-3 bg-primary-container px-8 py-5 text-[10px] font-black tracking-widest text-black uppercase transition-all hover:-translate-x-1 hover:-translate-y-1 active:translate-x-0 active:translate-y-0 lg:w-auto lg:justify-start lg:px-12 lg:py-6"
            >
              <span>{home.text('hero_cta')}</span>
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>

        <div aria-hidden className="absolute end-12 top-32 z-20 hidden flex-col items-end text-end font-mono text-[10px] tracking-[0.5em] text-fg uppercase opacity-20 light:opacity-50 lg:flex">
          <span>{home.text('meta_lat')}</span>
          <span>{home.text('meta_lng')}</span>
          <span>{home.text('meta_location')}</span>
        </div>

        <div aria-hidden className="absolute bottom-0 left-0 z-30 h-0.5 w-full overflow-hidden bg-fg/5">
          <div className="animate-progress h-full w-1/3 bg-primary-container" />
        </div>
      </section>
    </main>
  );
}
