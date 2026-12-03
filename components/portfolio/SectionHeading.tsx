import { Reveal } from './Reveal';

export function SectionHeading({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description?: React.ReactNode;
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="mb-4 flex items-center gap-3 font-code text-xs uppercase tracking-[0.3em] text-sky-300/80">
        <span>{index}</span>
        <span className="h-px w-12 bg-gradient-to-r from-sky-400/80 to-transparent" />
        <span>{title}</span>
      </div>
      <h2 className="font-display text-5xl font-bold tracking-tight text-white md:text-7xl">
        {title}
        <span className="text-sky-400">.</span>
      </h2>
      {description && (
        <div className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 md:text-base">
          {description}
        </div>
      )}
    </Reveal>
  );
}
