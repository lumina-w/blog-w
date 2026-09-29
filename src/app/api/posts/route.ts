import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, readJson } from '@/lib/api';
import { getPublishedPosts } from '@/lib/posts';
import { createPost, parseAction, parsePostInput } from '@/lib/post-write';

const PAGE_SIZE = 12;

export async function GET(request: NextRequest) {
  const page = Math.max(1, Number(request.nextUrl.searchParams.get('page')) || 1);
  const posts = await getPublishedPosts();
  return NextResponse.json(posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
}

/** Crea un post. Cualquier cuenta puede; solo admin publica sin revisión. */
export async function POST(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const raw = await readJson<Record<string, unknown>>(request);
  const action = parseAction(raw.action, user);
  if (!action) return jsonError('Acción no válida.', 400);
  const { data, error } = parsePostInput(raw);
  if (!data) return jsonError(error ?? 'Datos no válidos.', 400);

  const post = await createPost(user, data, action);
  return NextResponse.json({ id: post.id, slug: post.slug, status: post.status }, { status: 201 });
}
