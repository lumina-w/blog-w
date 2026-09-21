import type { Comment, Post, Prisma } from '@prisma/client';

import type { publicAuthorSelect } from '@/lib/db';

export const POST_CATEGORIES = [
  'desarrollo',
  'saas',
  'seguridad',
  'agroindustria',
  'casos-estudio',
  'opinion',
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

export type PostStatus = 'draft' | 'published';

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicAuthorSelect }>;

export type PostWithAuthor = Post & {
  author: PublicUser;
  _count?: { comments: number; favorites: number };
};

export type CommentWithAuthor = Comment & {
  author: PublicUser;
  replies?: CommentWithAuthor[];
};

export type ProfileStats = {
  postsCount: number;
  followersCount: number;
  followingCount: number;
};
