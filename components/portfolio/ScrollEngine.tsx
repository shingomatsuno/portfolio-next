'use client';

import 'lenis/dist/lenis.css';
import { useEffect } from 'react';
import { scrollToTarget, startScroll } from '@/lib/scroll/engine';

/** ポートフォリオページに 1 度だけマウントし、スクロールループとページ内リンクを受け持つ */
export function ScrollEngine() {
  useEffect(() => {
    const stop = startScroll();
    (window as unknown as { __pfReady?: boolean }).__pfReady = true;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey)
        return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      e.preventDefault();
      scrollToTarget(el);
      history.replaceState(null, '', hash);
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      stop();
    };
  }, []);

  return null;
}
