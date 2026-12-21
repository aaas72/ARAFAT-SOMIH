import RichText from './RichText';

export default function SectionHeader({ title, subtitle, meta }: { title: string; subtitle: string; meta?: string }) {
  return (
    <header className="mb-16 w-full overflow-hidden lg:mb-24">
      <div className="container mx-auto mb-8 px-6 md:px-12 lg:mb-12 lg:px-20 xl:px-32">
        <h1 className="font-display animate-fade-up m-0 p-0 text-5xl leading-[0.9] font-black tracking-tighter break-words text-white uppercase lg:text-8xl lg:leading-[0.8]">
          <RichText text={title} />
        </h1>
      </div>
      <div className="container mx-auto px-6 md:px-12 lg:px-20 xl:px-32">
        <div className="flex flex-col items-start justify-between gap-8 border-t border-white/10 pt-8 lg:flex-row lg:items-end lg:gap-gutter lg:pt-10">
          <p className="max-w-2xl text-body-md leading-relaxed text-gray-400 lg:text-body-lg">{subtitle}</p>
          {meta && (
            <p className="mt-4 text-[10px] font-bold tracking-[0.2em] whitespace-nowrap text-on-surface-variant uppercase opacity-60 lg:mt-0 lg:text-label-caps lg:opacity-100">
              {meta}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
