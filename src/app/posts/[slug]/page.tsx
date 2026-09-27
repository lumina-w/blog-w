import { getServerSession } from 'next-auth';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { AuthorCard } from '@/components/AuthorCard';
import { CommentThread } from '@/components/CommentThread';
import { MarkdownContent } from '@/components/MarkdownContent';
import { authOptions } from '@/lib/auth';
import { db, publicAuthorSelect } from '@/lib/db';
import { calculateReadTime } from '@/lib/utils';
import type { CommentWithAuthor } from '@/types';

export const dynamic = 'force-dynamic';

function buildCommentTree(flat: CommentWithAuthor[]): CommentWithAuthor[] {
  const byId = new Map(flat.map((c) => [c.id, { ...c, replies: [] as CommentWithAuthor[] }]));
  const roots: CommentWithAuthor[] = [];

  for (const comment of byId.values()) {
    if (comment.parentId) {
      byId.get(comment.parentId)?.replies?.push(comment);
    } else {
      roots.push(comment);
    }
  }

  return roots;
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getServerSession(authOptions);

  const post = await db.post.findUnique({
    where: { slug },
    include: {
      author: { select: publicAuthorSelect },
      comments: {
        include: { author: { select: publicAuthorSelect } },
        where: { status: 'published' },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!post || post.status !== 'published') notFound();

  const isFollowing = session?.user
    ? Boolean(
        await db.follow.findUnique({
          where: { followerId_followingId: { followerId: session.user.id, followingId: post.authorId } },
        }),
      )
    : false;

  const formattedDate = new Date(post.publishedAt ?? post.createdAt).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <article className="mx-auto max-w-3xl px-4 pt-16 pb-24 sm:px-6">
      <p className="mb-3 text-sm font-semibold tracking-widest text-brand uppercase">{post.category}</p>
      <h1 className="mb-4 font-heading text-4xl font-bold text-text-primary sm:text-5xl">{post.title}</h1>
      <time dateTime={new Date(post.publishedAt ?? post.createdAt).toISOString()} className="text-sm text-text-muted">
        {formattedDate} · {calculateReadTime(post.body)} min de lectura
      </time>

      {post.cover && (
        <Image
          src={post.cover}
          alt={post.title}
          width={768}
          height={400}
          className="mt-8 w-full rounded-2xl object-cover"
        />
      )}

      <div className="mt-8">
        <MarkdownContent content={post.body} />
      </div>

      <div className="mt-12">
        <AuthorCard author={post.author} isFollowing={isFollowing} />
      </div>

      <CommentThread postId={post.id} comments={buildCommentTree(post.comments)} />
    </article>
  );
}
