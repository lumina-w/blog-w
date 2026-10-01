// Lógica pura de los posts que viven como Markdown en `content/posts/*.md`:
// leer el frontmatter, validarlo y decidir qué cambia frente a la base.
// La usan `prisma/import-posts.mjs` (deploy) y su test (CI), así un archivo
// inválido se detecta en el PR y no al desplegar.

// Mantener igual a CATEGORY_IDS de src/lib/categories.ts (lo comprueba el test).
export const CATEGORY_IDS = ['ia', 'producto', 'diseno', 'desarrollo', 'seguridad'];

// Mismos límites que parsePostInput (src/lib/post-input.ts).
const LIMITS = { title: 160, description: 300, body: 100_000, tags: 8, tag: 30, cover: 500 };

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/;

/** Frontmatter mínimo: pares `clave: valor` de una línea entre `---`. */
export function splitFrontmatter(source) {
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const raw = line.slice(idx + 1).trim();
    data[key] = raw.replace(/^"(.*)"$/, '$1');
  }
  return { data, body: match[2].trim() + '\n' };
}

function parseTags(raw) {
  if (!raw) return [];
  const inner = raw.replace(/^\[(.*)\]$/, '$1');
  const tags = inner
    .split(',')
    .map((t) => t.trim().replace(/^["']|["']$/g, '').replace(/^#/, ''))
    .filter(Boolean);
  return [...new Set(tags)];
}

/** `2026-10-01` se publica a las 12:00 de Colombia; con hora y zona se respeta tal cual. */
function parseDate(raw) {
  if (DATE_ONLY_RE.test(raw)) return new Date(`${raw}T12:00:00-05:00`);
  if (DATE_TIME_RE.test(raw)) return new Date(raw);
  return null;
}

/**
 * Valida un archivo de post. `filename` es el nombre con extensión (`mi-post.md`);
 * el slug sale de ahí. Devuelve `{ post }` o `{ errors }`.
 */
export function parsePostFile(source, filename) {
  const errors = [];
  const slug = filename.replace(/\.md$/, '');
  if (!SLUG_RE.test(slug)) {
    errors.push('el nombre del archivo debe ser un slug en minúsculas, números y guiones (mi-post.md)');
  }

  const parts = splitFrontmatter(source);
  if (!parts) return { errors: [...errors, 'falta el frontmatter entre líneas ---'] };
  const { data, body } = parts;

  const title = data.title?.trim() ?? '';
  const description = data.description?.trim() ?? '';
  const category = data.category?.trim() ?? '';
  const cover = data.cover?.trim() ?? '';
  const tags = parseTags(data.tags);
  const date = data.date ? parseDate(data.date.trim()) : null;

  if (title.length < 3 || title.length > LIMITS.title) errors.push(`title debe tener entre 3 y ${LIMITS.title} caracteres`);
  if (description.length < 10 || description.length > LIMITS.description) {
    errors.push(`description debe tener entre 10 y ${LIMITS.description} caracteres`);
  }
  if (!CATEGORY_IDS.includes(category)) errors.push(`category debe ser una de: ${CATEGORY_IDS.join(', ')}`);
  if (!date || Number.isNaN(date.getTime())) {
    errors.push('date debe ser AAAA-MM-DD o una fecha ISO con hora y zona (2026-10-01T09:30:00-05:00)');
  }
  if (cover && (cover.length > LIMITS.cover || !/^(https:\/\/|\/(?!\/))/.test(cover))) {
    errors.push('cover debe ser una URL https o una ruta que empiece por /');
  }
  if (tags.length > LIMITS.tags) errors.push(`tags admite máximo ${LIMITS.tags}`);
  if (tags.some((t) => t.length > LIMITS.tag)) errors.push(`cada tag admite máximo ${LIMITS.tag} caracteres`);
  if (data.featured && !['true', 'false'].includes(data.featured)) errors.push('featured debe ser true o false');
  if (!body.trim()) errors.push('el post no tiene contenido');
  if (body.length > LIMITS.body) errors.push('el contenido es demasiado largo');

  if (errors.length > 0) return { errors };

  return {
    post: {
      slug,
      title,
      description,
      body,
      category,
      tags,
      cover: cover || null,
      // Si el frontmatter no trae `featured`, una actualización no toca el destacado.
      featured: data.featured === undefined ? undefined : data.featured === 'true',
      publishedAt: date,
    },
  };
}

/** Rutas locales (que empiezan por `/`) que el post usa: portada, imágenes y video del cuerpo. */
export function localAssets(post) {
  const found = new Set();
  if (post.cover?.startsWith('/')) found.add(post.cover);
  const patterns = [/!\[[^\]]*\]\(\s*(\/[^\s)]+)/g, /<(?:img|source|video)\b[^>]*?\ssrc=["'](\/[^"']+)["']/gi];
  for (const re of patterns) {
    for (const m of post.body.matchAll(re)) found.add(m[1]);
  }
  return [...found];
}

/**
 * Compara un post del archivo con el de la base y devuelve los campos a
 * actualizar, o null si ya coinciden. El archivo manda: lo que se edite en el
 * blog sobre un post importado se sobrescribe en el siguiente deploy.
 */
export function changesFor(existing, post) {
  const data = {};
  for (const key of ['title', 'description', 'body', 'category', 'cover']) {
    if (existing[key] !== post[key]) data[key] = post[key];
  }
  if (existing.tags.length !== post.tags.length || existing.tags.some((t, i) => t !== post.tags[i])) {
    data.tags = post.tags;
  }
  if (post.featured !== undefined && existing.featured !== post.featured) data.featured = post.featured;
  if (existing.status !== 'published') data.status = 'published';
  if (existing.publishedAt?.getTime() !== post.publishedAt.getTime()) data.publishedAt = post.publishedAt;
  return Object.keys(data).length > 0 ? data : null;
}
