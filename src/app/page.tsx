import { PostCard } from '@/components/PostCard';
import { db, publicAuthorSelect } from '@/lib/db';
import type { PostWithAuthor } from '@/types';

// Contenido cambia con cada post/comentario/follow: renderiza en cada
// request en vez de intentar prerenderizar en build time (que además
// requeriría una DB alcanzable durante `npm run build`).
export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const query = params.q?.trim();
  const category = params.category;
  const posts = (await db.post.findMany({
    where: {
      status: 'published',
      ...(category ? { category } : {}),
      ...(query ? { OR: [{ title: { contains: query, mode: 'insensitive' } }, { description: { contains: query, mode: 'insensitive' } }] } : {}),
    },
    orderBy: { publishedAt: 'desc' },
    include: { author: { select: publicAuthorSelect } },
  })) as PostWithAuthor[];

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6">
        <p className="mb-3 text-sm font-semibold tracking-widest text-brand uppercase">Lúmina W</p>
        <h1 className="mb-4 font-heading text-5xl font-bold text-text-primary sm:text-6xl">Blog</h1>
        <p className="max-w-4xl text-lg leading-relaxed text-text-muted">
          Ideas sobre desarrollo de software, SaaS, seguridad y producto. Por el equipo de{' '}
          <a href="https://luminaw.co" target="_blank" rel="noopener noreferrer" className="link text-sm!">
            Lúmina W
          </a>
          . <br />
          Escribimos sobre lo que construimos, lo que rompemos y lo que descubrimos. Sin filtro corporativo.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <form className="mb-8 flex flex-col gap-3 sm:flex-row" method="get">
          <input name="q" defaultValue={query} placeholder="Buscar publicaciones" className="flex-1 rounded-lg border border-light bg-card p-3 text-sm text-text-primary" />
          <select name="category" defaultValue={category ?? ''} className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary">
            <option value="">Todas las categorías</option>
            <option value="desarrollo">Desarrollo</option>
            <option value="saas">SaaS</option>
            <option value="seguridad">Seguridad</option>
            <option value="agroindustria">Agroindustria</option>
            <option value="casos-estudio">Casos de estudio</option>
            <option value="opinion">Opinión</option>
          </select>
          <button type="submit" className="btn-primary">Buscar</button>
        </form>
        {posts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-lg text-text-muted">Pronto habrá artículos aquí.</p>
            <p className="mt-2 text-sm text-text-muted">Vuelve en unos días.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
