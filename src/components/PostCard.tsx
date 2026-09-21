import Image from 'next/image';
import Link from 'next/link';

import type { PostWithAuthor } from '@/types';

export function PostCard({ post }: { post: PostWithAuthor }) {
  const formattedDate = new Date(post.publishedAt ?? post.createdAt).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Link
      href={`/posts/${post.slug}`}
      aria-label={post.title}
      className="group flex transform-gpu flex-col overflow-hidden rounded-2xl border border-light bg-card transition-all duration-200 hover:scale-[1.01] hover:shadow-lg hover:shadow-brand/10"
    >
      {post.cover && (
        <div className="h-48 shrink-0 overflow-hidden">
          <Image
            src={post.cover}
            alt={post.title}
            width={400}
            height={192}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="rounded-full bg-light px-2.5 py-0.5 text-xs font-semibold tracking-widest text-brand uppercase">
            {post.category}
          </span>
        </div>

        <h2 className="mb-2 font-heading text-lg leading-snug font-semibold text-text-primary transition-colors duration-150 group-hover:text-brand">
          {post.title}
        </h2>

        <p className="mb-4 line-clamp-2 flex-1 text-sm text-text-muted">{post.description}</p>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {post.author.avatar && (
              <Image
                src={post.author.avatar}
                alt={post.author.name}
                width={20}
                height={20}
                className="h-5 w-5 rounded-full object-cover"
              />
            )}
            <span className="text-xs text-text-muted">{post.author.name}</span>
          </div>
          <time dateTime={new Date(post.publishedAt ?? post.createdAt).toISOString()} className="text-xs text-text-muted">
            {formattedDate}
          </time>
        </div>
      </div>
    </Link>
  );
}
