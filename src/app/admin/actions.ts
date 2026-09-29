'use server';

import { revalidatePath } from 'next/cache';

import type { FormState } from '@/app/auth/actions';
import { notifyCommentPublished } from '@/lib/comments';
import { db } from '@/lib/db';
import { notify } from '@/lib/notify';
import { getCurrentUser } from '@/lib/session';
import { SITE_URL } from '@/lib/site';
import { hashToken, randomToken } from '@/lib/tokens';
import { isValidEmail, normalizeEmail } from '@/lib/utils';

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function requireAdminAction() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error('Solo la admin puede hacer esto.');
  return user;
}

export async function approvePost(postId: string) {
  const admin = await requireAdminAction();
  const post = await db.post.findUnique({ where: { id: postId } });
  if (!post || post.status !== 'pending') return;

  const now = new Date();
  await db.post.update({
    where: { id: postId },
    data: { status: 'published', reviewNote: null, reviewedAt: now, publishedAt: post.publishedAt ?? now },
  });
  await notify({
    userIds: [post.authorId],
    actorId: admin.id,
    type: 'post_approved',
    referenceId: post.id,
    message: `Tu post “${post.title}” fue aprobado y ya está publicado.`,
    link: `/posts/${post.slug}`,
  });
  revalidatePath('/', 'layout');
}

export async function rejectPost(postId: string, formData: FormData) {
  const admin = await requireAdminAction();
  const post = await db.post.findUnique({ where: { id: postId } });
  if (!post || post.status !== 'pending') return;

  const note = String(formData.get('note') ?? '').trim().slice(0, 1000) || null;
  await db.post.update({
    where: { id: postId },
    data: { status: 'rejected', reviewNote: note, reviewedAt: new Date() },
  });
  await notify({
    userIds: [post.authorId],
    actorId: admin.id,
    type: 'post_rejected',
    referenceId: post.id,
    message: `Tu post “${post.title}” fue devuelto.${note ? ` Nota: ${note}` : ''}`,
    link: `/write/${post.id}`,
  });
  revalidatePath('/admin');
}

export async function approveComment(commentId: string) {
  const admin = await requireAdminAction();
  const comment = await db.comment.findUnique({
    where: { id: commentId },
    include: { post: { select: { title: true, slug: true } }, parent: { select: { status: true } } },
  });
  if (!comment || comment.status !== 'pending') return;
  // Una respuesta no se publica bajo un comentario que no está publicado.
  if (comment.parent && comment.parent.status !== 'published') return;

  await db.comment.update({ where: { id: commentId }, data: { status: 'published', moderatedAt: new Date() } });
  await notifyCommentPublished(commentId);
  await notify({
    userIds: [comment.authorId],
    actorId: admin.id,
    type: 'comment_approved',
    referenceId: comment.id,
    message: `Tu comentario en “${comment.post.title}” fue aprobado y ya está publicado.`,
    link: `/posts/${comment.post.slug}#comentarios`,
  });
  revalidatePath('/admin');
  revalidatePath(`/posts/${comment.post.slug}`);
}

export async function rejectComment(commentId: string) {
  const admin = await requireAdminAction();
  const comment = await db.comment.findUnique({
    where: { id: commentId },
    include: { post: { select: { title: true, slug: true } } },
  });
  if (!comment || comment.status !== 'pending') return;

  await db.comment.update({ where: { id: commentId }, data: { status: 'rejected', moderatedAt: new Date() } });
  await notify({
    userIds: [comment.authorId],
    actorId: admin.id,
    type: 'comment_rejected',
    referenceId: comment.id,
    message: `Tu comentario en “${comment.post.title}” no se publicó.`,
    link: `/posts/${comment.post.slug}`,
  });
  revalidatePath('/admin');
  revalidatePath(`/posts/${comment.post.slug}`);
}

export async function toggleFeatured(postId: string) {
  await requireAdminAction();
  const post = await db.post.findUnique({ where: { id: postId }, select: { featured: true } });
  if (!post) return;
  await db.post.update({ where: { id: postId }, data: { featured: !post.featured } });
  revalidatePath('/', 'layout');
}

export async function createInvitationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdminAction();
  const email = normalizeEmail(String(formData.get('email') ?? ''));
  if (!isValidEmail(email)) return { error: 'Escribe un correo válido.' };

  const existingUser = await db.user.findUnique({ where: { email }, select: { emailVerified: true } });
  if (existingUser?.emailVerified) return { error: 'Ese correo ya tiene una cuenta activa.' };

  const token = randomToken();
  await db.invitation.upsert({
    where: { email },
    create: {
      email,
      token: hashToken(token),
      createdBy: admin.id,
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    },
    update: {
      token: hashToken(token),
      used: false,
      userId: null,
      createdBy: admin.id,
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    },
  });
  revalidatePath('/admin');
  // El token plano solo existe en esta respuesta: en la base queda el hash.
  return { ok: true, message: `${SITE_URL}/auth/invite/${token}`, email };
}

export async function revokeInvitation(invitationId: string) {
  await requireAdminAction();
  await db.invitation.deleteMany({ where: { id: invitationId, used: false } });
  revalidatePath('/admin');
}
