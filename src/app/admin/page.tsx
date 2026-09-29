import type { Metadata } from 'next';
import Link from 'next/link';

import {
  approveComment,
  approvePost,
  rejectComment,
  rejectPost,
  revokeInvitation,
  toggleFeatured,
} from '@/app/admin/actions';
import { InvitationForm, NewsletterForm, RejectForm } from '@/components/AdminForms';
import { newsletterConfigured } from '@/lib/brevo';
import { getCategory } from '@/lib/categories';
import { db } from '@/lib/db';
import { fmtDate, fmtRelative } from '@/lib/format';
import { newsletterSender } from '@/lib/senders';
import { requireAdmin } from '@/lib/session';

export const metadata: Metadata = { title: 'Panel de aprobación', robots: { index: false } };

export default async function AdminPage() {
  await requireAdmin();
  const [pending, pendingComments, published, invitations] = await Promise.all([
    db.post.findMany({
      where: { status: 'pending' },
      orderBy: { submittedAt: 'asc' },
      include: { author: { select: { name: true, username: true } } },
    }),
    db.comment.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: { name: true, username: true } },
        post: { select: { title: true, slug: true } },
      },
    }),
    db.post.findMany({
      where: { status: 'published' },
      orderBy: { publishedAt: 'desc' },
      include: { author: { select: { name: true, username: true } } },
    }),
    db.invitation.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
  ]);
  const now = new Date();
  const newsletterReady = newsletterConfigured();
  const sender = newsletterSender();

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Admin</div>
          <h1 className="section-hero__h">
            Panel de <em>aprobación</em>.
          </h1>
          <p className="section-hero__sub">
            Ningún post de otra cuenta se publica sin pasar por aquí. Al aprobar o devolver, el autor recibe una
            notificación en el blog.
          </p>
          <div className="section-hero__meta">
            <span>
              <strong>{pending.length}</strong> en revisión
            </span>
            <span>
              <strong>{pendingComments.length}</strong> {pendingComments.length === 1 ? 'comentario' : 'comentarios'} en
              revisión
            </span>
            <span>
              <strong>{published.length}</strong> publicados
            </span>
            <Link href="/admin/users">Gestionar usuarios →</Link>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="panel">
            <div className="panel__head">
              <h2>En revisión</h2>
              <span className="panel__count">{pending.length}</span>
            </div>
            {pending.length === 0 ? (
              <p className="empty">No hay posts esperando aprobación.</p>
            ) : (
              <div className="item-list">
                {pending.map((p) => (
                  <div className="item" key={p.id}>
                    <div>
                      <Link className="item__title" href={`/posts/${p.slug}`}>
                        {p.title}
                      </Link>
                      <div className="item__meta">
                        <span className="status status--pending">En revisión</span>
                        <span>{getCategory(p.category)?.name ?? p.category}</span>
                        <span>
                          por <Link href={`/profile/${p.author.username}`}>{p.author.name}</Link>
                        </span>
                        <span>enviado {p.submittedAt ? fmtRelative(p.submittedAt, now) : ''}</span>
                        {p.publishedAt && <span>edición de un post publicado</span>}
                      </div>
                      <p className="item__note">{p.description}</p>
                    </div>
                    <div className="item__actions">
                      <Link className="btn-secondary btn-sm" href={`/posts/${p.slug}`}>
                        Ver
                      </Link>
                      <form action={approvePost.bind(null, p.id)}>
                        <button type="submit" className="btn-primary btn-sm">
                          Aprobar
                        </button>
                      </form>
                      <RejectForm action={rejectPost.bind(null, p.id)} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel" id="comentarios">
            <div className="panel__head">
              <h2>Comentarios en revisión</h2>
              <span className="panel__count">{pendingComments.length}</span>
            </div>
            {pendingComments.length === 0 ? (
              <p className="empty">No hay comentarios retenidos.</p>
            ) : (
              <div className="item-list">
                {pendingComments.map((c) => (
                  <div className="item" key={c.id}>
                    <div>
                      <p
                        className="item__note"
                        style={{ marginTop: 0, whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}
                      >
                        {c.body}
                      </p>
                      <div className="item__meta">
                        <span className="status status--pending">Retenido</span>
                        {c.moderationReason && <span>{c.moderationReason}</span>}
                        <span>
                          por <Link href={`/profile/${c.author.username}`}>{c.author.name}</Link>
                        </span>
                        <span>
                          en <Link href={`/posts/${c.post.slug}#comentarios`}>{c.post.title}</Link>
                        </span>
                        <span>{fmtRelative(c.createdAt, now)}</span>
                      </div>
                    </div>
                    <div className="item__actions">
                      <form action={approveComment.bind(null, c.id)}>
                        <button type="submit" className="btn-primary btn-sm">
                          Aprobar
                        </button>
                      </form>
                      <form action={rejectComment.bind(null, c.id)}>
                        <button type="submit" className="btn-secondary btn-sm">
                          Rechazar
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel__head">
              <h2>Publicados</h2>
              <span className="panel__count">El destacado encabeza el home</span>
            </div>
            {published.length === 0 ? (
              <p className="empty">Todavía no hay posts publicados.</p>
            ) : (
              <div className="item-list">
                {published.map((p) => (
                  <div className="item" key={p.id}>
                    <div>
                      <Link className="item__title" href={`/posts/${p.slug}`}>
                        {p.title}
                      </Link>
                      <div className="item__meta">
                        {p.featured && <span className="status status--pending">Destacado</span>}
                        <span>{getCategory(p.category)?.name ?? p.category}</span>
                        <span>{p.author.name}</span>
                        <span>{p.publishedAt ? fmtDate(p.publishedAt) : ''}</span>
                        {p.newsletterSentAt && <span>newsletter enviada {fmtDate(p.newsletterSentAt)}</span>}
                      </div>
                    </div>
                    <div className="item__actions">
                      <form action={toggleFeatured.bind(null, p.id)}>
                        <button type="submit" className="btn-secondary btn-sm">
                          {p.featured ? 'Quitar destacado' : 'Destacar'}
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel" id="newsletter">
            <div className="panel__head">
              <h2>Newsletter</h2>
              <span className="panel__count">{newsletterReady ? 'Brevo conectado' : 'Sin configurar'}</span>
            </div>
            {newsletterReady && (
              <p className="field__hint" style={{ marginBottom: '12px' }}>
                Sale desde {sender.name} &lt;{sender.email}&gt;.
              </p>
            )}
            {!newsletterReady ? (
              <p className="empty">
                Define BREVO_API_KEY y BREVO_NEWSLETTER_LIST_ID en las variables de entorno para enviar posts a la
                lista.
              </p>
            ) : published.length === 0 ? (
              <p className="empty">Publica un post para poder enviarlo a la lista.</p>
            ) : (
              <NewsletterForm
                posts={published.map((p) => ({
                  id: p.id,
                  title: p.title,
                  sentAt: p.newsletterSentAt ? p.newsletterSentAt.toISOString() : null,
                }))}
              />
            )}
          </div>

          <div className="panel">
            <div className="panel__head">
              <h2>Invitaciones</h2>
              <span className="panel__count">{invitations.length}</span>
            </div>
            <InvitationForm />
            {invitations.length > 0 && (
              <div className="item-list" style={{ marginTop: '20px' }}>
                {invitations.map((inv) => {
                  const state = inv.used ? 'Usada' : inv.expiresAt < now ? 'Vencida' : 'Pendiente';
                  return (
                    <div className="item" key={inv.id}>
                      <div>
                        <div className="item__title" style={{ fontSize: '15px' }}>
                          {inv.email}
                        </div>
                        <div className="item__meta">
                          <span className={`status ${state === 'Pendiente' ? 'status--pending' : ''}`}>{state}</span>
                          <span>creada {fmtRelative(inv.createdAt, now)}</span>
                        </div>
                      </div>
                      {!inv.used && (
                        <div className="item__actions">
                          <form action={revokeInvitation.bind(null, inv.id)}>
                            <button type="submit" className="comment__action">
                              Revocar
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
