import type { Prisma } from '@prisma/client';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { ArticleActions } from '@/components/article/ArticleActions';
import { Comments, type CommentNode } from '@/components/article/Comments';
import { ReadingProgress } from '@/components/article/ReadingProgress';
import { ShareCard } from '@/components/article/ShareCard';
import { Toc } from '@/components/article/Toc';
import { Avatar } from '@/components/Avatar';
import { Byline } from '@/components/Byline';
import { CoverArt } from '@/components/CoverArt';
import { IconArrowLeft, IconArrowRight, IconClock } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { MarkdownBody } from '@/components/MarkdownBody';
import { Newsletter } from '@/components/Newsletter';
import { db, publicAuthorSelect } from '@/lib/db';
import { getCategory } from '@/lib/categories';
import { fmtDateLong, initials } from '@/lib/format';
import { extractToc } from '@/lib/markdown';
import { getPublishedPosts, summaryInclude, toSummary } from '@/lib/posts';
import { getCurrentUser } from '@/lib/session';
import { DEFAULT_OG_IMAGE, SITE, SITE_URL } from '@/lib/site';

const STATUS_LABEL: Record<string, string> = {
  draft: 'Borrador: solo lo ves tú.',
  pending: 'En revisión: se publica cuando el admin lo apruebe.',
  rejected: 'Devuelto por el admin. Edítalo y vuelve a enviarlo.',
};

const getPost = cache(async (slug: string) =>
  db.post.findUnique({
    where: { slug },
    include: {
      ...summaryInclude,
      author: { select: publicAuthorSelect },
    },
  }),
);

type CommentRow = Prisma.CommentGetPayload<{
  include: { author: { select: { id: true; username: true; name: true; avatar: true } } };
}>;

/**
 * Comentarios que ve quien mira: los publicados; además, la autora ve los suyos
 * retenidos y la admin ve todos los retenidos (para tener contexto al aprobar).
 */
async function loadComments(postId: string, viewer: { id: string; isAdmin: boolean } | null): Promise<CommentRow[]> {
  const visible: Prisma.CommentWhereInput[] = [{ status: 'published' }];
  if (viewer?.isAdmin) visible.push({ status: 'pending' });
  else if (viewer) visible.push({ status: 'pending', authorId: viewer.id });
  return db.comment.findMany({
    where: { postId, OR: visible },
    include: { author: { select: { id: true, username: true, name: true, avatar: true } } },
    orderBy: { createdAt: 'asc' },
  });
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post || post.status !== 'published') return { title: 'Post no encontrado' };
  return {
    title: post.title,
    description: post.description,
    // `alternates` del post reemplaza al del layout: se repite el feed.
    alternates: { canonical: `/posts/${post.slug}`, types: { 'application/rss+xml': '/feed.xml' } },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name],
      // El openGraph del post reemplaza al del layout, así que la imagen por
      // defecto se repite aquí cuando no hay portada.
      images: [post.cover ?? DEFAULT_OG_IMAGE],
    },
  };
}

function buildTree(flat: CommentRow[]): CommentNode[] {
  const nodes = new Map<string, CommentNode>();
  for (const c of flat) {
    nodes.set(c.id, {
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      parentId: c.parentId,
      pending: c.status === 'pending',
      author: { ...c.author, initials: initials(c.author.name) },
      replies: [],
    });
  }
  const roots: CommentNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : null;
    if (parent) parent.replies.push(node);
    else roots.push(node);
  }
  return roots;
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [post, viewer] = await Promise.all([getPost(slug), getCurrentUser()]);
  if (!post) notFound();

  const isPublished = post.status === 'published';
  const comments = isPublished ? await loadComments(post.id, viewer) : [];
  // Borradores: solo el autor. En revisión o devueltos: autor y admin.
  const canPreview = viewer && (viewer.id === post.authorId || (viewer.isAdmin && post.status !== 'draft'));
  if (!isPublished && !canPreview) notFound();

  const summary = toSummary(post);
  const author = post.author;
  const toc = extractToc(post.body);
  const url = `${SITE_URL}/posts/${post.slug}`;

  const sameCategory = isPublished
    ? await getPublishedPosts({ category: post.category, id: { not: post.id } })
    : [];
  const related =
    sameCategory.length > 0
      ? sameCategory.slice(0, 3)
      : isPublished
        ? (await getPublishedPosts({ id: { not: post.id } })).slice(0, 3)
        : [];

  return (
    <article className="article">
      {isPublished && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.description,
            inLanguage: 'es',
            datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
            dateModified: post.updatedAt.toISOString(),
            articleSection: summary.categoryName,
            ...(post.tags.length > 0 && { keywords: post.tags.join(', ') }),
            image: new URL(post.cover ?? DEFAULT_OG_IMAGE, SITE_URL).toString(),
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
            author: { '@type': 'Person', name: post.author.name, url: `${SITE_URL}/profile/${post.author.username}` },
            publisher: {
              '@type': 'Organization',
              name: SITE.brand,
              url: SITE.mainSite,
              logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/logo.webp` },
            },
          }}
        />
      )}
      <ReadingProgress />
      <div className="article__hero">
        <div className="container container--narrow">
          {!isPublished && (
            <div className="notice" style={{ marginBottom: '24px' }}>
              <strong>Vista previa.</strong> {STATUS_LABEL[post.status] ?? ''}
              {post.status === 'rejected' && post.reviewNote && <> Nota: {post.reviewNote}</>}{' '}
              {viewer?.id === post.authorId && <Link href={`/write/${post.id}`}>Editar</Link>}
            </div>
          )}
          <div className="article__context">
            <Link className="article__back" href="/">
              <IconArrowLeft size={13} stroke={2} /> Volver al blog
            </Link>
            <Link className="tag" href={`/category/${getCategory(post.category)?.slug ?? 'ai'}`}>
              {summary.categoryName}
            </Link>
            <span className="meta">{fmtDateLong(summary.date)}</span>
            <span className="meta">
              <IconClock size={12} stroke={2} style={{ marginRight: '4px', verticalAlign: 'middle' }} />{' '}
              {summary.readMinutes} min de lectura
            </span>
          </div>
          <h1 className="article__title">{post.title}</h1>
          <p className="article__lead">{post.description}</p>
          <div className="article__meta">
            <Byline author={summary.author} size="lg" />
            {isPublished && <ArticleActions postId={post.id} likes={summary.likes} title={post.title} url={url} />}
          </div>
        </div>
      </div>

      <div className="article__cover">
        <CoverArt cover={summary.coverArt} image={post.cover} alt={post.title} />
      </div>

      <div className="container container--wide">
        <div className="article__layout">
          <aside className="article__toc-col">
            <Toc items={toc} />
          </aside>

          <div className="prose">
            <MarkdownBody source={post.body} />
            {post.tags.length > 0 && (
              <>
                <hr />
                <div className="prose-tags">
                  {post.tags.map((t) => (
                    <Link key={t} className="tag tag--ghost" href={`/search?q=${encodeURIComponent(t)}`}>
                      #{t}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="article__author-col">
            <div className="author-card">
              <div className="author-card__head">
                <Avatar name={author.name} initials={summary.author.initials} avatar={author.avatar} size="lg" />
                <div>
                  <div className="author-card__name">{author.name}</div>
                  {author.headline && <div className="author-card__role">{author.headline}</div>}
                </div>
              </div>
              {author.bio && <p className="author-card__bio">{author.bio}</p>}
              <Link className="author-card__link" href={`/profile/${author.username}`}>
                Ver todos sus posts <IconArrowRight size={12} stroke={2} />
              </Link>
            </div>

            {isPublished && <ShareCard title={post.title} url={url} />}

            {related.length > 0 && (
              <div className="share-card">
                <div className="share-card__label">Sigue leyendo</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
                  {related.map((r) => (
                    <Link key={r.id} href={`/posts/${r.slug}`} className="plain" style={{ cursor: 'pointer' }}>
                      <div
                        style={{
                          fontFamily: 'ui-monospace, monospace',
                          fontSize: '10.5px',
                          letterSpacing: '0.16em',
                          textTransform: 'uppercase',
                          color: 'var(--brand-blue)',
                          marginBottom: '4px',
                        }}
                      >
                        {r.categoryName}
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: '15px',
                          letterSpacing: '-0.015em',
                          color: 'var(--text-primary)',
                          lineHeight: 1.2,
                        }}
                      >
                        {r.title}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {isPublished && <Comments postId={post.id} initial={buildTree(comments)} />}

      <Newsletter />
    </article>
  );
}
