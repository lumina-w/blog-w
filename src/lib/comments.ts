import { sendReplyNotification } from '@/lib/brevo';
import { db } from '@/lib/db';
import { notify } from '@/lib/notify';
import { adminUserIds } from '@/lib/session';

/**
 * Avisos de un comentario que ya quedó publicado: notificación en el blog y
 * correo a quien recibe la respuesta (la autora del comentario padre o, si es
 * raíz, la del post). Se llama al publicar y, para los retenidos, al aprobar.
 */
export async function notifyCommentPublished(commentId: string) {
  const comment = await db.comment.findUnique({
    where: { id: commentId },
    include: {
      author: { select: { id: true, name: true } },
      post: { select: { slug: true, title: true, authorId: true } },
      parent: { select: { authorId: true } },
    },
  });
  if (!comment || comment.status !== 'published') return;

  const recipientId = comment.parent?.authorId ?? comment.post.authorId;
  await notify({
    userIds: [recipientId],
    actorId: comment.author.id,
    type: 'reply',
    referenceId: comment.id,
    message: comment.parent
      ? `${comment.author.name} respondió tu comentario en “${comment.post.title}”.`
      : `${comment.author.name} comentó “${comment.post.title}”.`,
    link: `/posts/${comment.post.slug}#comentarios`,
  });

  if (recipientId !== comment.author.id) {
    const recipient = await db.user.findUnique({ where: { id: recipientId }, select: { email: true } });
    if (recipient) {
      await sendReplyNotification({
        to: recipient.email,
        replierName: comment.author.name,
        postSlug: comment.post.slug,
        postTitle: comment.post.title,
      });
    }
  }
}

/** Avisa a la admin que un comentario quedó retenido y espera revisión. */
export async function notifyCommentHeld(params: {
  commentId: string;
  authorId: string;
  authorName: string;
  postTitle: string;
}) {
  await notify({
    userIds: await adminUserIds(),
    actorId: params.authorId,
    type: 'comment_pending',
    referenceId: params.commentId,
    message: `Un comentario de ${params.authorName} en “${params.postTitle}” espera revisión.`,
    link: '/admin#comentarios',
  });
}
