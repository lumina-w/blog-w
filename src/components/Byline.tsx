'use client';

import Link from 'next/link';

import { Avatar } from '@/components/Avatar';
import { fmtDate } from '@/lib/format';
import type { AuthorSummary } from '@/lib/posts';

type Props = {
  author: AuthorSummary;
  date?: string;
  readMinutes?: number;
  size?: 'sm' | 'lg' | 'xl';
};

export function Byline({ author, date, readMinutes, size = 'sm' }: Props) {
  return (
    <span className="byline">
      <Avatar name={author.name} initials={author.initials} avatar={author.avatar} size={size} />
      <span style={{ display: 'inline-flex', flexDirection: 'column', gap: '2px' }}>
        <Link
          href={`/profile/${author.username}`}
          className="byline__name plain"
          onClick={(e) => e.stopPropagation()}
        >
          {author.name}
        </Link>
        <span className="byline__meta">
          {date && fmtDate(date)}
          {readMinutes != null && ` · ${readMinutes} min`}
        </span>
      </span>
    </span>
  );
}
