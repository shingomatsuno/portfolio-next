'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Github } from 'lucide-react';
import { Profile } from '@/types/user';
import { cn } from '@/lib/utils';

export default function Header({ profile }: { profile: Profile }) {
  const navItems = [
    'About',
    'Skills',
    'Projects',
    ...(profile.email ? ['Contact'] : []),
  ];
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const sections = navItems
      .map((item) => document.getElementById(item.toLowerCase()))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => observer.observe(s));

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav
        className={cn(
          'flex w-full max-w-4xl items-center justify-between gap-2 rounded-full border px-3 py-2 transition-all duration-500',
          scrolled
            ? 'border-white/10 bg-slate-950/70 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full px-2 py-1 font-display text-base font-bold tracking-tight text-white"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-violet-500 font-code text-[11px] text-slate-950">
            {'</>'}
          </span>
          <span className="hidden sm:inline">Portfolio</span>
        </Link>

        <ul className="flex items-center gap-0.5 sm:gap-1">
          {navItems.map((item) => {
            const id = item.toLowerCase();
            const isActive = active === id;
            return (
              <li key={item}>
                <a
                  href={`#${id}`}
                  className={cn(
                    'relative rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm',
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white',
                  )}
                >
                  {item}
                </a>
              </li>
            );
          })}
        </ul>

        {profile.github_url ? (
          <a
            href={profile.github_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Github className="h-4 w-4" />
          </a>
        ) : (
          <span className="w-9" />
        )}
      </nav>
    </header>
  );
}
