'use server';

import { revalidatePath } from 'next/cache';

import type { FormState } from '@/app/auth/actions';
import { newsletterConfigured, sendNewsletterCampaign, sendNewsletterTest } from '@/lib/brevo';
import { notifyCommentPublished } from '@/lib/comments';
import { db } from '@/lib/db';
import { buildNewsletterHtml, forTestSend, newsletterNames } from '@/lib/newsletter';
import { notify } from '@/lib/notify';
import { checkRateLimits, LIMITS, rateLimitMessage, rulesFor } from '@/lib/rate-limit';
import { getCurrentUser } from '@/lib/session';
import { removeUserUploads } from '@/lib/storage';
import { SITE_URL } from '@/lib/site';
import { getCategory } from '@/lib/categories';
import { hashToken, randomToken } from '@/lib/tokens';
import { isAdminEmail } from '@/lib/auth';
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

  const note =
    String(formData.get('note') ?? '')
      .trim()
      .slice(0, 1000) || null;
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

/** Cuenta sobre la que la admin puede actuar: existe y no es la propia admin. */
async function managedUser(userId: string, adminId: string) {
  if (userId === adminId) return null;
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, username: true, suspendedAt: true },
  });
  return user && !isAdminEmail(user.email) ? user : null;
}

/** Suspende una cuenta: no puede entrar ni actuar, y sus sesiones abiertas dejan de valer. Su contenido no se toca. */
export async function suspendUser(userId: string, formData: FormData) {
  const admin = await requireAdminAction();
  const user = await managedUser(userId, admin.id);
  if (!user || user.suspendedAt) return;

  const reason =
    String(formData.get('reason') ?? '')
      .trim()
      .slice(0, 300) || null;
  await db.user.update({
    where: { id: user.id },
    data: { suspendedAt: new Date(), suspendedReason: reason, sessionVersion: { increment: 1 } },
  });
  revalidatePath('/admin/users');
}

export async function reactivateUser(userId: string) {
  const admin = await requireAdminAction();
  const user = await managedUser(userId, admin.id);
  if (!user?.suspendedAt) return;

  await db.user.update({ where: { id: user.id }, data: { suspendedAt: null, suspendedReason: null } });
  revalidatePath('/admin/users');
}

/**
 * Elimina la cuenta y todo lo suyo (posts, comentarios, likes, guardados,
 * seguidores, notificaciones e imágenes subidas). No se puede deshacer: exige
 * escribir el usuario para confirmar.
 */
export async function deleteUser(userId: string, formData: FormData) {
  const admin = await requireAdminAction();
  const user = await managedUser(userId, admin.id);
  if (!user) return;
  if (
    String(formData.get('confirm') ?? '')
      .trim()
      .replace(/^@/, '') !== user.username
  )
    return;

  await removeUserUploads(user.id);
  await db.user.delete({ where: { id: user.id } });
  revalidatePath('/', 'layout');
}

/**
 * Newsletter de un post publicado. `intent=test` manda una prueba al correo de
 * la admin; `intent=send` crea la campaña en Brevo y la envía a toda la lista.
 * Un post que ya se envió pide confirmar el reenvío.
 */
export async function sendNewsletterAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdminAction();
  if (!newsletterConfigured()) {
    return { error: 'Falta configurar BREVO_API_KEY y BREVO_NEWSLETTER_LIST_ID.' };
  }

  const blocked = await checkRateLimits(rulesFor('newsletterSend', LIMITS.newsletterSend, { userId: admin.id }));
  if (blocked) return { error: rateLimitMessage(blocked) };

  const post = await db.post.findUnique({
    where: { id: String(formData.get('postId') ?? '') },
    include: { author: { select: { name: true } } },
  });
  if (!post || post.status !== 'published') return { error: 'Elige un post publicado.' };

  const intent = formData.get('intent') === 'send' ? 'send' : 'test';
  const note = String(formData.get('note') ?? '')
    .trim()
    .slice(0, 600);
  const html = buildNewsletterHtml(
    {
      title: post.title,
      excerpt: post.description,
      url: `${SITE_URL}/posts/${post.slug}`,
      authorName: post.author.name,
      categoryName: getCategory(post.category)?.name ?? post.category,
      coverUrl: post.cover,
    },
    note,
  );
  const { subject, campaignName } = newsletterNames(post.title);

  try {
    if (intent === 'test') {
      await sendNewsletterTest(admin.email, subject, forTestSend(html, SITE_URL));
      return { ok: true, message: `Te enviamos una prueba a ${admin.email}.` };
    }

    if (post.newsletterSentAt && formData.get('resend') !== 'on') {
      return { error: 'Este post ya se envió a la lista. Marca "Enviar de nuevo" si quieres repetirlo.' };
    }
    const campaignId = await sendNewsletterCampaign({
      name: campaignName,
      subject,
      previewText: post.description,
      html,
    });
    await db.post.update({
      where: { id: post.id },
      data: { newsletterSentAt: new Date(), newsletterCampaignId: campaignId },
    });
    revalidatePath('/admin');
    return { ok: true, message: `Campaña enviada a la lista (Brevo #${campaignId}).` };
  } catch (error) {
    console.error('[admin] envío de newsletter fallido', error);
    return { error: 'Brevo no aceptó el envío. Revisa la API key, la lista y el remitente verificado.' };
  }
}
