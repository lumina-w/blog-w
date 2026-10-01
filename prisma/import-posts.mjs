// Sincroniza con la base los posts de `content/posts/*.md` (ver docs/CONTENT.md).
// Corre en cada deploy de producción, después del seed. A diferencia del seed
// (que solo migra con la tabla vacía), aquí el archivo es la fuente de verdad:
// crea los posts nuevos y actualiza los que cambiaron, por slug. No borra
// posts cuyo archivo desaparezca.
//
// Autor de los posts nuevos: el usuario de ADMIN_EMAIL. En una actualización
// no se toca el autor, ni los likes, guardados o comentarios.
//
// Uso: `node prisma/import-posts.mjs` (necesita DATABASE_URL y ADMIN_EMAIL).

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PrismaClient } from '@prisma/client';

import { changesFor, parsePostFile } from './post-file.mjs';

const POSTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'posts');

async function readPosts() {
  let files;
  try {
    files = (await readdir(POSTS_DIR)).filter((f) => f.endsWith('.md')).sort();
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const posts = [];
  const problems = [];
  for (const file of files) {
    const { post, errors } = parsePostFile(await readFile(path.join(POSTS_DIR, file), 'utf8'), file);
    if (errors) problems.push(...errors.map((e) => `${file}: ${e}`));
    else posts.push(post);
  }
  if (problems.length > 0) throw new Error(`Posts inválidos:\n${problems.join('\n')}`);
  return posts;
}

async function main() {
  const posts = await readPosts();
  if (posts.length === 0) {
    console.log('import-posts: no hay posts en content/posts.');
    return;
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    console.log('import-posts: ADMIN_EMAIL no está definido, no se importa nada.');
    return;
  }

  const db = new PrismaClient();
  try {
    const author = await db.user.findUnique({ where: { email: adminEmail } });
    if (!author) {
      console.log('import-posts: no existe la cuenta de ADMIN_EMAIL, no se importa nada.');
      return;
    }

    const created = [];
    const updated = [];
    for (const post of posts) {
      const existing = await db.post.findUnique({ where: { slug: post.slug } });
      if (!existing) {
        await db.post.create({
          data: {
            ...post,
            featured: post.featured ?? false,
            status: 'published',
            authorId: author.id,
            createdAt: post.publishedAt,
            submittedAt: post.publishedAt,
            reviewedAt: post.publishedAt,
          },
        });
        created.push(post.slug);
        continue;
      }
      const data = changesFor(existing, post);
      if (data) {
        await db.post.update({ where: { id: existing.id }, data });
        updated.push(post.slug);
      }
    }

    console.log(
      `import-posts: ${created.length} creados${created.length ? ` (${created.join(', ')})` : ''}, ` +
        `${updated.length} actualizados${updated.length ? ` (${updated.join(', ')})` : ''}, ` +
        `${posts.length - created.length - updated.length} sin cambios.`,
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
