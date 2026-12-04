import Lenis from 'lenis';
import { pinProgress } from './math';

/**
 * ページ全体で 1 本だけ回す requestAnimationFrame ループ。
 * Lenis を先に進め、その後スクロール駆動の各セクションが自分の進捗を読んでスタイルを直接書く。
 * スクロール中に React の state は通さない。
 */
type Subscriber = (time: number) => void;

const subscribers = new Set<Subscriber>();
let lenis: Lenis | null = null;
let running = false;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function startScroll() {
  if (running) return () => {};
  running = true;
  // スムーズスクロールはスクロール挙動への唯一の変更。reduced motion では切る。
  if (!prefersReducedMotion()) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  }

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
    running = false;
  };
}

export function onFrame(fn: Subscriber) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/**
 * ピン留めセクション 1 つについて、画面内にあり進捗が実際に動いたときだけ render(p) を呼ぶ。
 */
export function drive(
  section: Element,
  render: (p: number, rect: DOMRect, vh: number) => void,
) {
  let last = -1;
  let lastW = -1;
  return onFrame(() => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    const w = window.innerWidth;
    if (Math.abs(p - last) < 0.00005 && w === lastW) return;
    last = p;
    lastW = w;
    render(p, rect, vh);
  });
}

/** ページ内リンクは Lenis 経由でなめらかに移動させる */
export function scrollToTarget(target: number | HTMLElement) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target });
  } else {
    target.scrollIntoView();
  }
}
