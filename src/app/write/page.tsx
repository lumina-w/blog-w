import type { Metadata } from 'next';

import { PostEditor } from '@/components/PostEditor';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Escribir', robots: { index: false } };

export default async function WritePage() {
  const user = await requireUser('/write');
  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Escribir</div>
          <h1 className="section-hero__h">
            Nuevo <em>post</em>.
          </h1>
          <p className="section-hero__sub">
            {user.isAdmin
              ? 'Como admin, lo que publiques sale directo al blog.'
              : 'Cuando lo envíes, pasa a revisión. Se publica cuando la admin lo apruebe y te llega una notificación.'}
          </p>
        </div>
      </section>
      <section className="page-section">
        <div className="container container--narrow" style={{ maxWidth: '880px' }}>
          <PostEditor isAdmin={user.isAdmin} />
        </div>
      </section>
    </>
  );
}
