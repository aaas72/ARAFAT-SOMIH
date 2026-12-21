'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import type { Award } from '@/lib/types';

interface Props {
  locale: Locale;
  awards: Award[];
  title: ReactNode;
  closingNote: string;
  emptyText: string;
}

/** Split screen: hovering or focusing an award swaps the image on the other side. */
export default function AwardsShowcase({ locale, awards, title, closingNote, emptyText }: Props) {
  const withImages = awards.filter((a) => a.image);
  const [activeId, setActiveId] = useState(withImages[0]?.id);

  return (
    <div className="flex w-full flex-col bg-background lg:h-screen lg:flex-row lg:overflow-hidden">
      <section className="relative h-[40vh] w-full overflow-hidden border-b border-white/5 bg-black lg:h-full lg:w-1/2 lg:border-e lg:border-b-0">
        {withImages.map((award, i) => (
          <Image
            key={award.id}
            src={award.image!.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            preload={i === 0}
            placeholder={award.image!.blurDataURL ? 'blur' : 'empty'}
            blurDataURL={award.image!.blurDataURL}
            className={`object-cover brightness-75 contrast-125 grayscale transition-opacity duration-300 ${
              award.id === activeId ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90" />
        <div className="relative z-10 flex h-full flex-col items-start justify-end p-8 lg:justify-center lg:p-0">
          <div className="w-full max-w-3xl px-8 lg:px-24 xl:px-32">
            {title}
            <div className="animate-grow-x h-1 w-20 bg-primary-container shadow-[0_0_15px_rgba(57,255,20,0.6)]" />
          </div>
        </div>
      </section>

      <section className="scrollbar-none h-auto w-full bg-background lg:h-full lg:w-1/2 lg:overflow-y-auto">
        <div className="w-full max-w-3xl px-8 py-12 lg:px-24 lg:py-24 xl:px-32">
          {awards.length === 0 && <p className="text-sm tracking-widest text-gray-500 uppercase">{emptyText}</p>}
          <ol className="flex flex-col">
            {awards.map((award, i) => (
              <li
                key={award.id}
                tabIndex={award.image ? 0 : -1}
                onMouseEnter={() => award.image && setActiveId(award.id)}
                onFocus={() => award.image && setActiveId(award.id)}
                onClick={() => award.image && setActiveId(award.id)}
                style={{ animationDelay: `${i * 60}ms` }}
                className="group animate-fade-up flex cursor-pointer flex-col border-b border-white/5 py-8 outline-none md:flex-row md:items-baseline lg:py-10"
              >
                <div className="mb-3 shrink-0 md:mb-0 md:w-24">
                  <span className="font-mono text-xs tracking-tighter text-gray-600 transition-colors group-hover:text-primary-container group-focus:text-primary-container lg:text-sm">
                    {award.year}
                  </span>
                </div>
                <div className="flex-1 pe-6">
                  <h2 className="font-display text-xl leading-[1.1] font-bold text-white transition-colors duration-300 group-hover:text-primary-container group-focus:text-primary-container lg:text-3xl">
                    {award.title[locale]}
                  </h2>
                  <p className="mt-3 text-[9px] font-bold tracking-[0.2em] text-gray-500 uppercase opacity-60 lg:text-xs">{award.category[locale]}</p>
                </div>
                <ArrowRight
                  aria-hidden
                  size={24}
                  className="hidden text-primary-container opacity-0 transition-all duration-300 group-hover:translate-x-3 group-hover:opacity-100 lg:block rtl:rotate-180 rtl:group-hover:-translate-x-3"
                />
              </li>
            ))}
          </ol>

          {closingNote && (
            <p className="mt-16 max-w-xs border-t border-white/5 pt-8 text-[9px] leading-relaxed tracking-[0.3em] text-gray-500 uppercase opacity-40 lg:mt-20 lg:pt-10 lg:text-[10px]">
              {closingNote}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
