import type { Metadata } from 'next';
import AwardsShowcase from '@/components/AwardsShowcase';
import RichText from '@/components/RichText';
import { getDictionary } from '@/dictionaries';
import { getAwards, getContent } from '@/lib/data';
import { getLocale } from '@/lib/locale';
import { pageMetadata, plain } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [content, awards] = await Promise.all([getContent('awards', locale), getAwards()]);
  return pageMetadata({
    locale,
    path: '/awards',
    title: plain(content.text('meta_title')),
    description: plain(content.text('meta_desc')),
    image: awards.find((a) => a.image)?.image,
  });
}

export default async function AwardsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [content, awards] = await Promise.all([getContent('awards', locale), getAwards()]);

  return (
    <main id="main" className="grow">
      <AwardsShowcase
        locale={locale}
        awards={awards}
        emptyText={dict.awards.empty}
        title={
          <h1 className="font-display animate-fade-up mb-6 text-3xl leading-[0.9] font-black tracking-tighter text-fg uppercase mix-blend-difference light:mix-blend-normal lg:text-6xl lg:leading-none">
            <RichText text={content.text('header_title')} highlightClass="text-highlight" />
          </h1>
        }
        closingNote={content.text('header_meta')}
      />
    </main>
  );
}
