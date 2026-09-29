import type { Metadata } from 'next';
import Link from 'next/link';

import { deleteUser, reactivateUser, suspendUser } from '@/app/admin/actions';
import { DeleteUserForm, SuspendForm } from '@/components/AdminForms';
import { Pagination } from '@/components/Pagination';
import { isAdminEmail } from '@/lib/auth';
import { db } from '@/lib/db';
import { fmtDate, fmtRelative } from '@/lib/format';
import { paginate, parsePage } from '@/lib/pagination';
import { requireAdmin } from '@/lib/session';

export const metadata: Metadata = { title: 'Usuarios', robots: { index: false } };

const PER_PAGE = 20;

type SearchParams = Promise<{ q?: string; page?: string }>;

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const q = (params.q ?? '').trim().slice(0, 80);

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: 'insensitive' as const } },
          { username: { contains: q, mode: 'insensitive' as const } },
          { email: { contains: q, mode: 'insensitive' as const } },
        ],
      }
    : {};
  const [total, suspended] = await Promise.all([
    db.user.count({ where }),
    db.user.count({ where: { suspendedAt: { not: null } } }),
  ]);
  const { page, totalPages, skip, take } = paginate(total, parsePage(params.page), PER_PAGE);
  // Aquí sí se lee el correo: la página es solo para la admin y no viaja a ningún client component.
  const users = await db.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip,
    take,
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      emailVerified: true,
      suspendedAt: true,
      suspendedReason: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });
  const now = new Date();

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Admin</div>
          <h1 className="section-hero__h">
            <em>Usuarios</em>.
          </h1>
          <p className="section-hero__sub">
            Una cuenta suspendida no puede entrar ni actuar, pero su contenido se queda. Eliminarla borra todo lo suyo.
          </p>
          <div className="section-hero__meta">
            <span>
              <strong>{total}</strong> {q ? 'coincidencias' : total === 1 ? 'cuenta' : 'cuentas'}
            </span>
            <span>
              <strong>{suspended}</strong> {suspended === 1 ? 'suspendida' : 'suspendidas'}
            </span>
            <Link href="/admin">← Panel de aprobación</Link>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="panel">
            <form method="get" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <input
                name="q"
                className="input"
                defaultValue={q}
                placeholder="Buscar por nombre, usuario o correo"
                aria-label="Buscar usuarios"
                style={{ flex: 1, minWidth: '220px' }}
              />
              <button type="submit" className="btn-secondary btn-sm">
                Buscar
              </button>
              {q && (
                <Link className="comment__action" href="/admin/users">
                  Limpiar
                </Link>
              )}
            </form>

            {users.length === 0 ? (
              <p className="empty">No hay usuarios{q ? ' que coincidan' : ''}.</p>
            ) : (
              <div className="item-list">
                {users.map((u) => {
                  const isAdminAccount = u.id === admin.id || isAdminEmail(u.email);
                  return (
                    <div className="item" key={u.id} data-testid={`user-${u.username}`}>
                      <div>
                        <Link className="item__title" href={`/profile/${u.username}`}>
                          {u.name}
                        </Link>
                        <div className="item__meta">
                          <span>@{u.username}</span>
                          <span>{u.email}</span>
                          {isAdminAccount && <span className="status status--published">Admin</span>}
                          {u.suspendedAt ? (
                            <span className="status status--rejected">Suspendida</span>
                          ) : !u.emailVerified ? (
                            <span className="status">Sin verificar</span>
                          ) : null}
                          <span>
                            {u._count.posts} {u._count.posts === 1 ? 'post' : 'posts'} · {u._count.comments}{' '}
                            {u._count.comments === 1 ? 'comentario' : 'comentarios'}
                          </span>
                          <span title={fmtDate(u.createdAt)}>desde {fmtRelative(u.createdAt, now)}</span>
                        </div>
                        {u.suspendedAt && u.suspendedReason && (
                          <p className="item__note">Motivo: {u.suspendedReason}</p>
                        )}
                      </div>
                      {!isAdminAccount && (
                        <div className="item__actions">
                          {u.suspendedAt ? (
                            <form action={reactivateUser.bind(null, u.id)}>
                              <button type="submit" className="btn-secondary btn-sm">
                                Reactivar
                              </button>
                            </form>
                          ) : (
                            <SuspendForm action={suspendUser.bind(null, u.id)} />
                          )}
                          <DeleteUserForm action={deleteUser.bind(null, u.id)} username={u.username} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <Pagination basePath="/admin/users" params={{ q: q || undefined }} page={page} totalPages={totalPages} />
          </div>
        </div>
      </section>
    </>
  );
}
