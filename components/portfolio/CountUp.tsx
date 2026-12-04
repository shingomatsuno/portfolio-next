'use client';

import { useEffect, useRef } from 'react';
import { easeOutCubic } from '@/lib/scroll/math';
import { prefersReducedMotion } from '@/lib/scroll/engine';

/** 画面に入ったら 0 から value まで数え上げる（SSR では最終値を出しておく） */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const DURATION = 1400;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          el.textContent = String(Math.round(easeOutCubic(t) * value));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        el.textContent = '0';
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
