'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { clamp } from '@/lib/scroll/math';
import { prefersReducedMotion } from '@/lib/scroll/engine';
import { Reveal } from './Reveal';

export type ReelProject = {
  id: string;
  name: string;
  details: string;
  from: string; // yyyy/MM
  to: string | null; // yyyy/MM、null は進行中
  year: number;
  skills: { id: number; name: string; icon_url?: string }[];
};

// カードの左端をコンテナ（max-w-6xl）の左端に揃える余白
const EDGE = 'max(1.5rem, calc((100vw - 72rem) / 2))';

/**
 * プロジェクトを古い順に横へ並べたカルーセル。
 * 縦スクロールはページのまま（ピン留めしない）。横スクロール・ドラッグ・矢印ボタン・キーボードで送る。
 * 横の進み具合に合わせてタイムラインが描かれ、年とカウンターが進む。
 */
export function ProjectsReel({
  projects,
  intro,
}: {
  projects: ReelProject[];
  intro: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const n = projects.length;

  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>('[data-card]'),
    );
    const ticks = Array.from(
      track.querySelectorAll<HTMLElement>('[data-tick]'),
    );
    let current = -1;
    let raf = 0;

    const update = () => {
      raf = 0;
      const max = scroller.scrollWidth - scroller.clientWidth;
      const progress = max > 0 ? clamp(scroller.scrollLeft / max) : 1;
      const box = scroller.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      // 基準線は進み具合に合わせて左端→右端へ動く。最後のカードも必ず「現在地」になれる
      const anchor = box.left + pad + progress * (box.width - pad * 2);

      const rects = cards.map((c) => c.getBoundingClientRect());
      let nearest = 0;
      let best = Infinity;
      rects.forEach((r, i) => {
        const d = Math.abs(r.left + r.width / 2 - anchor);
        if (d < best) {
          best = d;
          nearest = i;
        }
      });

      const trackLeft = track.getBoundingClientRect().left;
      const drawn = clamp(anchor - trackLeft, 0, track.scrollWidth);
      if (fillRef.current)
        fillRef.current.style.transform = `scaleX(${drawn / track.scrollWidth})`;
      if (riderRef.current)
        riderRef.current.style.transform = `translate3d(${drawn}px, 0, 0)`;
      if (barRef.current)
        barRef.current.style.transform = `scaleX(${progress})`;
      rects.forEach((r, i) =>
        ticks[i]?.classList.toggle('is-lit', r.left < anchor),
      );
      if (prevRef.current) prevRef.current.disabled = scroller.scrollLeft <= 2;
      if (nextRef.current)
        nextRef.current.disabled = scroller.scrollLeft >= max - 2;

      if (nearest !== current) {
        cards[current]?.classList.remove('is-active');
        cards[nearest]?.classList.add('is-active');
        current = nearest;
        if (nowRef.current)
          nowRef.current.textContent = String(nearest + 1).padStart(2, '0');
        if (yearRef.current) {
          const proj = projects[nearest];
          yearRef.current.textContent = proj.to ? String(proj.year) : 'Now';
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // マウスはドラッグでも送れるように（タッチはネイティブのスワイプに任せる）
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = scroller.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        scroller.classList.add('is-dragging');
        scroller.setPointerCapture(e.pointerId);
      }
      if (moved) scroller.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      // スナップを戻すと最寄りのカードへ吸着する
      if (moved) scroller.classList.remove('is-dragging');
    };
    // ドラッグ直後のクリック（リンク等）は無効化
    const onClickCapture = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };

    update();
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    scroller.addEventListener('pointerdown', onDown);
    scroller.addEventListener('pointermove', onMove);
    scroller.addEventListener('pointerup', onUp);
    scroller.addEventListener('pointercancel', onUp);
    scroller.addEventListener('click', onClickCapture, true);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      scroller.removeEventListener('pointerdown', onDown);
      scroller.removeEventListener('pointermove', onMove);
      scroller.removeEventListener('pointerup', onUp);
      scroller.removeEventListener('pointercancel', onUp);
      scroller.removeEventListener('click', onClickCapture, true);
    };
  }, [projects]);

  const step = (dir: 1 | -1) => {
    const scroller = scrollerRef.current;
    const list = trackRef.current?.querySelector('ol');
    const card = list?.firstElementChild as HTMLElement | null | undefined;
    if (!scroller || !list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 24;
    scroller.scrollBy({
      left: dir * (card.offsetWidth + gap),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  if (n === 0) {
    return (
      <section id="projects" className="px-6 py-24 md:py-36">
        <div className="mx-auto max-w-6xl">
          {intro}
          <p className="mt-8 text-slate-500">プロジェクト情報がありません</p>
        </div>
      </section>
    );
  }

  const buttonClass =
    'flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.15] text-white transition-colors duration-200 hover:bg-white/[0.08] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <section
      id="projects"
      className="py-24 md:py-36"
      aria-labelledby="projects-title"
    >
      <div className="px-6">
        <Reveal className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>{intro}</div>
            <div className="flex items-end justify-between gap-8 md:justify-end">
              <div aria-hidden>
                <span
                  ref={yearRef}
                  className="block font-display text-5xl font-bold tabular-nums leading-none tracking-tight text-white md:text-6xl"
                >
                  {projects[0].to ? projects[0].year : 'Now'}
                </span>
                <span className="mt-3 flex items-center gap-3 whitespace-nowrap font-code text-xs tracking-[0.14em] text-slate-500">
                  <span ref={nowRef} className="tabular-nums text-white">
                    01
                  </span>
                  <span>/ {String(n).padStart(2, '0')}</span>
                  <span className="relative inline-block h-px w-20 bg-white/[0.15] md:w-28">
                    <span
                      ref={barRef}
                      className="absolute inset-0 origin-left scale-x-0 bg-sky-400"
                    />
                  </span>
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  ref={prevRef}
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="前のプロジェクト"
                  className={buttonClass}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  ref={nextRef}
                  type="button"
                  onClick={() => step(1)}
                  aria-label="次のプロジェクト"
                  className={buttonClass}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal index={1}>
        <div
          ref={scrollerRef}
          tabIndex={0}
          role="region"
          aria-label="プロジェクト一覧（横にスクロールできます）"
          className="pf-reel-scroller mt-12 overflow-x-auto overscroll-x-contain"
        >
          <div
            ref={trackRef}
            className="relative w-max pb-12"
            style={{ paddingLeft: EDGE, paddingRight: EDGE }}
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

            <ol className="flex gap-4 md:gap-6">
              {projects.map((project, i) => (
                <li
                  key={project.id}
                  className="relative flex-none snap-start"
                  style={{ scrollMarginLeft: EDGE }}
                >
                  <article
                    data-card
                    className="pf-card flex h-[23rem] w-[80vw] flex-col p-6 sm:w-[22rem] md:h-[24rem] md:w-[clamp(19rem,27vw,24rem)] md:p-7"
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
                                draggable={false}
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
      </Reveal>

      <p className="mx-auto mt-4 box-content max-w-6xl px-6 font-code text-[10px] uppercase tracking-[0.16em] text-slate-600">
        ← Drag / Swipe →
      </p>
    </section>
  );
}
