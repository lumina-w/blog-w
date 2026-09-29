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

export type PostListOptions = {
  skip?: number;
  take?: number;
  orderBy?: Prisma.PostOrderByWithRelationInput | Prisma.PostOrderByWithRelationInput[];
};

export async function getPublishedPosts(
  where: Prisma.PostWhereInput = {},
  options: PostListOptions = {},
): Promise<PostSummary[]> {
  const posts = await db.post.findMany({
    where: { ...where, ...publishedWhere },
    orderBy: options.orderBy ?? { publishedAt: 'desc' },
    skip: options.skip,
    take: options.take,
    include: summaryInclude,
  });
  return posts.map(toSummary);
}

export function countPublishedPosts(where: Prisma.PostWhereInput = {}): Promise<number> {
  return db.post.count({ where: { ...where, ...publishedWhere } });
}

/** Posts publicados por categoría, para los contadores de los filtros. */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const groups = await db.post.groupBy({ by: ['category'], where: publishedWhere, _count: { _all: true } });
  return Object.fromEntries(groups.map((g) => [g.category, g._count._all]));
}

/** El post que encabeza el home: el destacado más reciente o, si no hay, el último publicado. */
export async function getFeaturedPost(): Promise<PostSummary | null> {
  const post =
    (await db.post.findFirst({
      where: { ...publishedWhere, featured: true },
      orderBy: { publishedAt: 'desc' },
      include: summaryInclude,
    })) ??
    (await db.post.findFirst({ where: publishedWhere, orderBy: { publishedAt: 'desc' }, include: summaryInclude }));
  return post ? toSummary(post) : null;
}

export type CategoryStats = { posts: number; authors: number; minutes: number };

/** Totales del hero de una categoría, calculados en la base (mismo criterio que `calculateReadTime`). */
export async function getCategoryStats(category: string): Promise<CategoryStats> {
  const [row] = await db.$queryRaw<CategoryStats[]>`
    SELECT
      COUNT(*)::int AS "posts",
      COUNT(DISTINCT "authorId")::int AS "authors",
      COALESCE(SUM(GREATEST(3, CEIL(cardinality(regexp_split_to_array(btrim("body"), '[[:space:]]+'))::numeric / 200))), 0)::int AS "minutes"
    FROM "Post"
    WHERE "status" = 'published' AND "category" = ${category}`;
  return row ?? { posts: 0, authors: 0, minutes: 0 };
}

/**
 * Posts de una categoría de más largo a más corto. El tiempo de lectura sale
 * del largo del cuerpo y Prisma no ordena por una expresión, de ahí el SQL.
 */
export async function getPublishedPostsByLength(category: string, skip: number, take: number): Promise<PostSummary[]> {
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "Post"
    WHERE "status" = 'published' AND "category" = ${category}
    ORDER BY length("body") DESC, "publishedAt" DESC, "id"
    LIMIT ${take} OFFSET ${skip}`;
  const posts = await db.post.findMany({ where: { id: { in: rows.map((r) => r.id) } }, include: summaryInclude });
  const byId = new Map(posts.map((p) => [p.id, p]));
  return rows.flatMap((r) => (byId.has(r.id) ? [toSummary(byId.get(r.id)!)] : []));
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
