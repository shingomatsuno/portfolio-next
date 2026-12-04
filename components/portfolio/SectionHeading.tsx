import { Reveal } from './Reveal';

/** "01 — About" のアイブロウ + 1 語だけセリフ体イタリックの見出し */
export function SectionHeading({
  index,
  label,
  title,
  serif,
  description,
  id,
  bare = false,
}: {
  index: string;
  label: string;
  /** 見出しのサンセリフ部分 */
  title: string;
  /** 見出しの仕事をしている 1 語 */
  serif: string;
  description?: React.ReactNode;
  id?: string;
  /** ピン留めステージ内では Reveal を使わない */
  bare?: boolean;
}) {
  const body = (
    <>
      <p className="mb-5 flex items-center gap-3 font-code text-[11px] uppercase tracking-[0.2em] text-slate-500">
        <span className="text-sky-400">{index}</span>
        <span className="h-px w-10 bg-white/[0.15]" />
        <span>{label}</span>
      </p>
      <h2
        id={id}
        className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-none tracking-[-0.035em] text-white"
      >
        {title} <em className="pf-serif text-sky-300">{serif}</em>
      </h2>
      {description && (
        <div className="mt-5 max-w-xl text-sm leading-relaxed text-slate-400 md:text-[15px]">
          {description}
        </div>
      )}
    </>
  );

  if (bare) return <div>{body}</div>;
  return <Reveal className="mb-12 md:mb-16">{body}</Reveal>;
}
