'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { IconSearch } from '@/components/icons';

/** Barra de /search: actualiza ?q= mientras se escribe. */
export function SearchBar({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);

  useEffect(() => {
    if (q === initialQuery) return;
    const t = setTimeout(() => {
      router.replace(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search', { scroll: false });
    }, 250);
    return () => clearTimeout(t);
  }, [q, initialQuery, router]);

  return (
    <div className="search-page__bar">
      <IconSearch size={18} />
      <input
        autoFocus
        type="text"
        placeholder="Escribe tu consulta…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Buscar"
      />
    </div>
  );
}
