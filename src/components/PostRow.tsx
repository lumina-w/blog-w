'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { CoverArt } from '@/components/CoverArt';
import { fmtDate } from '@/lib/format';
import type { PostSummary } from '@/lib/posts';

export function PostRow({ post }: { post: PostSummary }) {
  const router = useRouter();
  const href = `/posts/${post.slug}`;
  return (
    <article className="post-row" onClick={() => router.push(href)}>
      <div className="post-row__cover">
        <CoverArt cover={post.coverArt} image={post.cover} alt={post.title} />
      </div>
      <div className="post-row__copy">
        <div className="post-row__cat">{post.categoryName}</div>
        <h3 className="post-row__title">
          <Link href={href} onClick={(e) => e.stopPropagation()}>
            {post.title}
          </Link>
        </h3>
        <p className="post-row__excerpt">{post.excerpt}</p>
      </div>
      <div className="post-row__meta">
        {fmtDate(post.date)}
        <br />
        {post.readMinutes} min · {post.comments} {post.comments === 1 ? 'comentario' : 'comentarios'}
      </div>
    </article>
  );
}
