'use client';

import { useEffect, useState } from 'react';

import { IconHash } from '@/components/icons';
import type { TocItem } from '@/lib/markdown';

export function Toc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  // Scrollspy: el primer encabezado visible en la franja superior.
  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headings.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (a.target as HTMLElement).offsetTop - (b.target as HTMLElement).offsetTop);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-100px 0px -65% 0px', threshold: 0 },
    );
    headings.forEach((h) => obs.observe(h));
    return () => obs.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav className="toc" aria-label="En este post">
      <div className="toc__label">
        <IconHash size={12} stroke={2} /> En este post
      </div>
      <ul>
        {items.map((t) => (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              className={`${t.level === 3 ? 'lvl-3' : ''} ${activeId === t.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(t.id);
                if (el) {
                  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
                  history.replaceState(null, '', `#${t.id}`);
                }
              }}
            >
              {t.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
