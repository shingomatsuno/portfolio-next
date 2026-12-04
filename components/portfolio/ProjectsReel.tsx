'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { drive } from '@/lib/scroll/engine';
import { clamp, range } from '@/lib/scroll/math';

export type ReelProject = {
  id: string;
  name: string;
  details: string;
  from: string; // yyyy/MM
  to: string | null; // yyyy/MM、null は進行中
  year: number;
  skills: { id: number; name: string; icon_url?: string }[];
};

// ── ビート（ピン留め区間の進捗 0–1）──────────────────────────────
// 0.00–0.05  ステージに到着。イントロが落ち着く
// 0.05–0.95  トラックが横へ流れ、タイムラインが描かれ、年が進む
// 0.95–1.00  最後のカード（＝現在）で止まってから離れる
const WINDOW: [number, number] = [0.05, 0.95];

/**
 * 縦スクロールでプロジェクトを古い順に横へ流す。
 * フォーカス線に一番近いカードがくっきり、離れるほど沈む。
 * 下のレールはフォーカス線まで描かれ、ライダーが年を運ぶ。
 */
export function ProjectsReel({
  projects,
  intro,
}: {
  projects: ReelProject[];
  intro: ReactNode;
}) {
  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);

  const n = projects.length;
  // カード 1 枚あたり約 60svh。少なすぎると駆け足、多すぎると間延びする
  const stageHeight = Math.max(260, 100 + n * (n > 6 ? 48 : 70));

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>('[data-card]'),
    );
    const ticks = Array.from(
      track.querySelectorAll<HTMLElement>('[data-tick]'),
    );
    let current = -1;

    return drive(stage, (p) => {
      const vw = window.innerWidth;
      const mobile = vw < 768;
      const FOCUS = mobile ? 0.5 : 0.62;
      const k = range(p, ...WINDOW);

      // offsetLeft はトランスフォーム前のレイアウト位置なので、移動中も安定している
      const travel = Math.max(
        0,
        track.offsetLeft + track.scrollWidth - vw * (mobile ? 1 : 0.94),
      );
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      // まとめて読む → まとめて書く
      const trackLeft = track.getBoundingClientRect().left;
      const rects = cards.map((c) => c.getBoundingClientRect());
      let nearest = 0;
      let best = Infinity;
      const offs = rects.map((r, i) => {
        const off = (r.left + r.width / 2 - vw * FOCUS) / vw;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
        return off;
      });

      offs.forEach((off, i) => {
        const a = clamp(Math.abs(off) * (mobile ? 1.4 : 1.6));
        cards[i].style.opacity = String(1 - a * 0.6);
        cards[i].style.transform = `scale(${1 - a * 0.06})`;
        const lit = rects[i].left < vw * FOCUS;
        ticks[i]?.classList.toggle('is-lit', lit);
      });

      // レールはフォーカス線まで描かれる
      const drawn = clamp(vw * FOCUS - trackLeft, 0, track.scrollWidth);
      if (fillRef.current)
        fillRef.current.style.transform = `scaleX(${drawn / track.scrollWidth})`;
      if (riderRef.current)
        riderRef.current.style.transform = `translate3d(${drawn}px, 0, 0)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${k})`;

      if (nearest !== current) {
        current = nearest;
        if (nowRef.current)
          nowRef.current.textContent = String(nearest + 1).padStart(2, '0');
        if (yearRef.current) {
          const proj = projects[nearest];
          yearRef.current.textContent = proj.to ? String(proj.year) : 'Now';
        }
      }
    });
  }, [projects]);

  if (n === 0) {
    return (
      <section id="projects" className="px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          {intro}
          <p className="mt-8 text-slate-500">プロジェクト情報がありません</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      ref={stageRef}
      className="pf-stage relative"
      style={{ height: `${stageHeight}svh` }}
      aria-labelledby="projects-title"
    >
      <div className="pf-stage__pin sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden md:flex-row md:items-center md:justify-start">
        {/* イントロ：カードはこの下をくぐって消えていく */}
        <div className="relative z-10 flex-none px-6 pt-20 md:w-[34vw] md:self-stretch md:bg-[linear-gradient(to_right,#05070c_78%,transparent)] md:pl-[6vw] md:pr-12 md:pt-0">
          <div className="flex h-full flex-col justify-center">
            {intro}
            <div className="mt-6 md:mt-10" aria-hidden>
              <span
                ref={yearRef}
                className="block font-display text-5xl font-bold tabular-nums leading-none tracking-tight text-white md:text-7xl"
              >
                {projects[0].to ? projects[0].year : 'Now'}
              </span>
              <span className="mt-4 flex items-center gap-3 whitespace-nowrap font-code text-xs tracking-[0.14em] text-slate-500">
                <span ref={nowRef} className="tabular-nums text-white">
                  01
                </span>
                <span>/ {String(n).padStart(2, '0')}</span>
                <span className="relative inline-block h-px w-20 bg-white/[0.15] md:w-32">
                  <span
                    ref={barRef}
                    className="absolute inset-0 origin-left scale-x-0 bg-sky-400"
                  />
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* トラック */}
        <div
          ref={trackRef}
          className="pf-reel-track relative mt-8 w-max flex-none px-6 pb-12 will-change-transform md:mt-0 md:pl-0 md:pr-[8vw]"
        >
          {/* タイムラインのレール */}
          <div
            aria-hidden
            className="absolute bottom-6 left-0 right-0 h-px bg-white/10"
          >
            <div
              ref={fillRef}
              className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-sky-400/0 via-sky-400/70 to-sky-400"
            />
            <div ref={riderRef} className="absolute -top-[5px] left-0">
              <span className="absolute -left-[11px] -top-[6px] h-[22px] w-[22px] rounded-full bg-sky-400/25" />
              <span className="absolute -left-[5px] top-0 h-[11px] w-[11px] rounded-full bg-white" />
            </div>
          </div>

          <ol className="flex gap-5 md:gap-7">
            {projects.map((project, i) => (
              <li key={project.id} className="relative flex-none">
                <article
                  data-card
                  className="pf-card flex h-[min(23rem,52svh)] w-[78vw] origin-bottom flex-col p-6 sm:w-[22rem] md:h-[min(24rem,56svh)] md:w-[clamp(19rem,27vw,25rem)] md:p-7"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="font-display text-4xl font-bold tabular-nums text-white/[0.15]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {project.to ? (
                      <span className="font-code text-[11px] tabular-nums tracking-[0.08em] text-slate-500">
                        {project.from} — {project.to}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 font-code text-[11px] tabular-nums tracking-[0.08em] text-sky-300">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                        {project.from} — 現在
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.01em] text-white">
                    {project.name}
                  </h3>
                  <p className="mt-3 line-clamp-4 whitespace-pre-line break-words text-sm leading-relaxed text-slate-400">
                    {project.details}
                  </p>
                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {project.skills.length > 0 ? (
                      project.skills.map((skill) => (
                        <li
                          key={skill.id}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] text-slate-300"
                        >
                          {skill.icon_url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={skill.icon_url}
                              alt=""
                              className="h-3.5 w-3.5 rounded-sm bg-white object-contain p-[1px]"
                            />
                          )}
                          {skill.name}
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-slate-600">スキル未設定</li>
                    )}
                  </ul>
                </article>
                {/* レール上の目盛りと年 */}
                <div
                  data-tick
                  aria-hidden
                  className="pf-tick absolute -bottom-[28px] left-0 flex h-2 items-center gap-2 font-code text-[10px] tracking-[0.14em] text-slate-600"
                >
                  <span className="h-2 w-2 rounded-full border border-white/25 bg-[#05070c]" />
                  {project.year}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
