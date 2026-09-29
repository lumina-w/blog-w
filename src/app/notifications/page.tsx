import type { Metadata } from 'next';
import Link from 'next/link';

import { RefreshOnMount } from '@/components/RefreshOnMount';
import { db } from '@/lib/db';
import { fmtRelative } from '@/lib/format';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Notificaciones', robots: { index: false } };

const FALLBACK: Record<string, string> = {
  reply: 'Tienes una respuesta nueva.',
  follow: 'Tienes un seguidor nuevo.',
  favorite: 'Guardaron uno de tus posts.',
  like: 'A alguien le gustó uno de tus posts.',
  post_pending: 'Hay un post esperando revisión.',
  post_approved: 'Tu post fue aprobado.',
  post_rejected: 'Tu post fue devuelto.',
  comment_pending: 'Hay un comentario esperando revisión.',
  comment_approved: 'Tu comentario fue aprobado.',
  comment_rejected: 'Tu comentario no se publicó.',
};

export default async function NotificationsPage() {
  const user = await requireUser('/notifications');
  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
  if (unreadIds.length > 0) {
    await db.notification.updateMany({ where: { id: { in: unreadIds } }, data: { read: true } });
  }

  return (
    <>
      <RefreshOnMount when={unreadIds.length > 0} />
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Cuenta</div>
          <h1 className="section-hero__h">Notificaciones.</h1>
          <p className="section-hero__sub">Respuestas, likes, seguidores y el estado de tus posts en revisión.</p>
        </div>
      </section>
      <section className="section">
        <div className="container container--narrow">
          {notifications.length === 0 ? (
            <p className="empty">No tienes notificaciones todavía.</p>
          ) : (
            <div className="item-list">
              {notifications.map((n) => {
                const text = n.message ?? FALLBACK[n.type] ?? 'Notificación';
                return (
                  <div key={n.id} className={`notif ${unreadIds.includes(n.id) ? '' : 'notif--read'}`}>
                    <span className="notif__dot" aria-hidden="true" />
                    <p className="notif__text">{n.link ? <Link href={n.link}>{text}</Link> : text}</p>
                    <span className="notif__time">{fmtRelative(n.createdAt)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
