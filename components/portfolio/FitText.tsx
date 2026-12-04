'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * 1 行を親要素の幅ぴったりに収める（vw の当て推量ではなく実測）。
 * maxVh で高さに対する上限を付けられる（短い名前が巨大になりすぎないように）。
 */
export function FitText({
  children,
  className,
  maxVh,
}: {
  children: ReactNode;
  className?: string;
  maxVh?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const PROBE = 100;
    const fit = () => {
      el.style.fontSize = `${PROBE}px`;
      const cs = getComputedStyle(parent);
      const available =
        parent.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight);
      const natural = el.offsetWidth;
      if (natural <= 0) return;
      let size = (PROBE * available) / natural;
      if (maxVh) size = Math.min(size, (window.innerHeight * maxVh) / 100);
      el.style.fontSize = `${size}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [maxVh]);

  return (
    <span
      ref={ref}
      className={cn('inline-block whitespace-nowrap', className)}
      // JS が走るまでの仮のサイズ
      style={{ fontSize: 'clamp(3rem, 12vw, 10rem)' }}
    >
      {children}
    </span>
  );
}
