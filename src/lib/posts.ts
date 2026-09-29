import type { Prisma } from '@prisma/client';

import { getCategory } from '@/lib/categories';
import { coverFor, type CoverSpec } from '@/lib/cover';
import { db, publicAuthorSelect } from '@/lib/db';
import { initials } from '@/lib/format';
import { calculateReadTime } from '@/lib/utils';

export type AuthorSummary = {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  headline: string | null;
  initials: string;
};

/** Forma serializable de un post para listados y client components. */
export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  tags: string[];
  cover: string | null;
  coverArt: CoverSpec;
  date: string;
  readMinutes: number;
  likes: number;
  comments: number;
  featured: boolean;
  author: AuthorSummary;
};

export const summaryInclude = {
  author: { select: publicAuthorSelect },
  _count: { select: { likes: true, comments: { where: { status: 'published' } } } },
} satisfies Prisma.PostInclude;

type PostWithCounts = Prisma.PostGetPayload<{ include: typeof summaryInclude }>;

export function toAuthorSummary(author: {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  headline: string | null;
}): AuthorSummary {
  return {
    id: author.id,
    username: author.username,
    name: author.name,
    avatar: author.avatar,
    headline: author.headline,
    initials: initials(author.name),
  };
}

export function toSummary(post: PostWithCounts): PostSummary {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.description,
    category: post.category,
    categoryName: getCategory(post.category)?.name ?? post.category,
    tags: post.tags,
    cover: post.cover,
    coverArt: coverFor(post.slug, post.category, post.featured),
    date: (post.publishedAt ?? post.createdAt).toISOString(),
    readMinutes: calculateReadTime(post.body),
    likes: post._count.likes,
    comments: post._count.comments,
    featured: post.featured,
    author: toAuthorSummary(post.author),
  };
}

export const publishedWhere = { status: 'published' } satisfies Prisma.PostWhereInput;

export async function getPublishedPosts(where: Prisma.PostWhereInput = {}): Promise<PostSummary[]> {
  const posts = await db.post.findMany({
    where: { ...where, ...publishedWhere },
    orderBy: { publishedAt: 'desc' },
    include: summaryInclude,
  });
  return posts.map(toSummary);
}

/** Qué posts guardó y a cuáles dio like el usuario actual. */
export async function getViewerState(userId: string | null | undefined) {
  if (!userId) return { bookmarks: [] as string[], likes: [] as string[] };
  const [favorites, likes] = await Promise.all([
    db.favorite.findMany({ where: { userId }, select: { postId: true } }),
    db.like.findMany({ where: { userId }, select: { postId: true } }),
  ]);
  return { bookmarks: favorites.map((f) => f.postId), likes: likes.map((l) => l.postId) };
}

/** Autores con al menos un post publicado (footer, conteo del hero). */
export async function getPublishedAuthors(): Promise<AuthorSummary[]> {
  const authors = await db.user.findMany({
    where: { posts: { some: publishedWhere } },
    select: { id: true, username: true, name: true, avatar: true, headline: true },
    orderBy: { name: 'asc' },
  });
  return authors.map(toAuthorSummary);
}
