import type { Metadata } from 'next';
import Link from 'next/link';

import { PasswordForm, ProfileForm } from '@/components/AccountForms';
import { DeletePostButton } from '@/components/DeletePostButton';
import { PostRow } from '@/components/PostRow';
import { getCategory } from '@/lib/categories';
import { db } from '@/lib/db';
import { fmtDate } from '@/lib/format';
import { summaryInclude, toSummary } from '@/lib/posts';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Mi cuenta', robots: { index: false } };

const STATUS: Record<string, string> = {
  draft: 'Borrador',
  pending: 'En revisión',
  published: 'Publicado',
  rejected: 'Devuelto',
};

type SearchParams = Promise<{ bienvenida?: string; enviado?: string }>;

export default async function MePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const current = await requireUser('/me');
  const [user, posts, favorites] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: current.id },
      select: { name: true, username: true, headline: true, bio: true, avatar: true, links: true, passwordHash: true },
    }),
    db.post.findMany({ where: { authorId: current.id }, orderBy: { updatedAt: 'desc' } }),
    db.favorite.findMany({
      where: { userId: current.id, post: { status: 'published' } },
      orderBy: { createdAt: 'desc' },
      include: { post: { include: summaryInclude } },
    }),
  ]);

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Cuenta</div>
          <h1 className="section-hero__h">
            Hola, <em>{user.name.split(' ')[0]}</em>.
          </h1>
          <p className="section-hero__sub">Tus posts, lo que guardaste y tu perfil público.</p>
          <div className="section-hero__meta">
            <span>
              <strong>{posts.length}</strong> {posts.length === 1 ? 'post' : 'posts'}
            </span>
            <span>
              <strong>{favorites.length}</strong> guardados
            </span>
            <Link href={`/profile/${user.username}`} style={{ textTransform: 'none', letterSpacing: 0 }}>
              Ver mi perfil público ↗
            </Link>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {params.bienvenida && (
            <div className="notice" style={{ marginBottom: '24px' }}>
              Tu cuenta está lista. Revisa tu usuario y completa tu perfil.
            </div>
          )}
          {params.enviado && (
            <div className="notice" style={{ marginBottom: '24px' }}>
              Tu post quedó en revisión. Te llega una notificación cuando la admin lo apruebe o lo devuelva.
            </div>
          )}
          <div className="account-layout">
            <div>
              <div className="panel">
                <div className="panel__head">
                  <h2>Mis posts</h2>
                  <Link className="btn-primary btn-sm" href="/write">
                    Escribir un post
                  </Link>
                </div>
                {posts.length === 0 ? (
                  <p className="empty">Todavía no has escrito nada. Cuando envíes un post, pasa a revisión.</p>
                ) : (
                  <div className="item-list">
                    {posts.map((p) => (
                      <div className="item" key={p.id}>
                        <div>
                          <Link className="item__title" href={`/posts/${p.slug}`}>
                            {p.title}
                          </Link>
                          <div className="item__meta">
                            <span className={`status status--${p.status}`}>{STATUS[p.status] ?? p.status}</span>
                            <span>{getCategory(p.category)?.name ?? p.category}</span>
                            <span>Editado {fmtDate(p.updatedAt)}</span>
                          </div>
                          {p.status === 'rejected' && p.reviewNote && (
                            <p className="item__note">Nota de la admin: {p.reviewNote}</p>
                          )}
                        </div>
                        <div className="item__actions">
                          <Link className="comment__action plain" href={`/write/${p.id}`}>
                            Editar
                          </Link>
                          <DeletePostButton postId={p.id} title={p.title} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="panel">
                <div className="panel__head">
                  <h2>Guardados</h2>
                  <span className="panel__count">{favorites.length}</span>
                </div>
                {favorites.length === 0 ? (
                  <p className="empty">Usa el marcador de cualquier post para guardarlo aquí.</p>
                ) : (
                  <div className="post-list">
                    {favorites.map((f) => (
                      <PostRow key={f.id} post={toSummary(f.post)} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <ProfileForm
                profile={{
                  name: user.name,
                  username: user.username,
                  headline: user.headline,
                  bio: user.bio,
                  avatar: user.avatar,
                  links: (user.links ?? {}) as Record<string, string>,
                }}
              />
              <PasswordForm hasPassword={Boolean(user.passwordHash)} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
