import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { PostEditor } from '@/components/PostEditor';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Editar post', robots: { index: false } };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/write/${id}`);
  const post = await db.post.findUnique({ where: { id } });
  if (!post || post.authorId !== user.id) notFound();

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Escribir</div>
          <h1 className="section-hero__h">
            Editar <em>post</em>.
          </h1>
          <p className="section-hero__sub">{post.title}</p>
        </div>
      </section>
      <section className="page-section">
        <div className="container container--narrow" style={{ maxWidth: '880px' }}>
          <PostEditor
            isAdmin={user.isAdmin}
            post={{
              id: post.id,
              title: post.title,
              description: post.description,
              body: post.body,
              category: post.category,
              tags: post.tags,
              cover: post.cover,
              status: post.status,
              reviewNote: post.reviewNote,
            }}
          />
        </div>
      </section>
    </>
  );
}
