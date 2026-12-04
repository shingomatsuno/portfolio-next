'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * 画面に入ったら一度だけ `.is-in` を付ける。見た目は globals.scss の [data-reveal]。
 * JS が無いときは `html.js` が付かないので最初から表示される。
 */
export function Reveal({
  children,
  className,
  index = 0,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  /** 兄弟間の時間差（70ms 刻み） */
  index?: number;
  as?: 'div' | 'li' | 'section';
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-in');
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add('is-in');
        io.disconnect();
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      // @ts-expect-error ref の型は Tag によって変わるが、どれも HTMLElement
      ref={ref}
      data-reveal=""
      className={className}
      style={{ '--i': index } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
