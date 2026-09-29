import { db } from '@/lib/db';

export type NotificationType =
  | 'reply'
  | 'follow'
  | 'favorite'
  | 'like'
  | 'post_pending'
  | 'post_approved'
  | 'post_rejected'
  | 'comment_pending'
  | 'comment_approved'
  | 'comment_rejected';

/** Notificación dentro del blog (campana del nav). Nunca a uno mismo. */
export async function notify(params: {
  userIds: string[];
  actorId?: string;
  type: NotificationType;
  referenceId: string;
  message: string;
  link: string;
}) {
  const recipients = [...new Set(params.userIds)].filter((id) => id && id !== params.actorId);
  if (recipients.length === 0) return;
  await db.notification.createMany({
    data: recipients.map((userId) => ({
      userId,
      type: params.type,
      referenceId: params.referenceId,
      message: params.message,
      link: params.link,
    })),
  });
}
