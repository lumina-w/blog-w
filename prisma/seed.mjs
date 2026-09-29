// Migra a la base los posts que vivían como Markdown en el sitio Astro
// (prisma/seed/posts/*.md). Solo actúa si la tabla Post está vacía, y crea
// todos los posts en una sola transacción: corre en cada deploy de
// producción, pero en la práctica migra una sola vez y nunca pisa ediciones
// ni revive un post borrado desde el blog.
//
// Autor: el usuario de ADMIN_EMAIL. Si todavía no existe, se crea sin
// contraseña; entra con Google/GitHub/LinkedIn (se vincula por email) o con
// "Olvidé mi contraseña".
//
// Uso: `npx prisma db seed` (local) o automático en `vercel-build`
// (producción).

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PrismaClient } from '@prisma/client';

const POSTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'seed', 'posts');

const ADMIN_PROFILE = {
  name: 'Valentina Ramírez',
  username: 'wavival',
  headline: 'Fundadora · Lúmina W',
  bio: 'Full Stack Developer colombiana con experiencia en Django, React y Next.js. Entrego aplicaciones reales: multiusuario, lógica de negocio compleja, APIs propias y frontends que la gente usa.',
  links: { website: 'https://wavival.dev', github: 'https://github.com/wavival' },
};

/** Frontmatter mínimo: pares `clave: valor` de una línea entre `---`. */
function parsePost(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('Post sin frontmatter');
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

async function findOrCreateAdmin(db, email) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return existing;

  let username = ADMIN_PROFILE.username;
  for (let i = 1; await db.user.findUnique({ where: { username } }); i++) {
    username = `${ADMIN_PROFILE.username}-${i}`;
  }

  return db.user.create({
    data: { ...ADMIN_PROFILE, username, email, emailVerified: new Date() },
  });
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    console.log('seed: ADMIN_EMAIL no está definido, no se migran posts.');
    return;
  }

  const db = new PrismaClient();
  try {
    if ((await db.post.count()) > 0) {
      console.log('seed: ya hay posts en la base, no se migra nada.');
      return;
    }

    const author = await findOrCreateAdmin(db, adminEmail);
    const files = (await readdir(POSTS_DIR)).filter((f) => f.endsWith('.md')).sort();
    const posts = [];

    for (const file of files) {
      const { data, body } = parsePost(await readFile(path.join(POSTS_DIR, file), 'utf8'));
      const date = new Date(`${data.date}T12:00:00-05:00`);
      posts.push({
        slug: file.replace(/\.md$/, ''),
        title: data.title,
        description: data.description,
        body,
        category: data.category,
        featured: data.featured === 'true',
        status: 'published',
        authorId: author.id,
        createdAt: date,
        submittedAt: date,
        reviewedAt: date,
        publishedAt: date,
      });
    }

    await db.$transaction(posts.map((data) => db.post.create({ data })));
    console.log(`seed: ${posts.map((p) => p.slug).join(', ')} migrados.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
