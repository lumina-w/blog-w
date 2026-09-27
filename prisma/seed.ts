import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

const posts = [
  {
    slug: 'welcome',
    file: 'welcome.md',
    title: 'Blog de Lúmina W.',
    description: 'Arrancamos este espacio para compartir lo que aprendemos construyendo software, SaaS y productos digitales reales.',
    category: 'bienvenida',
    cover: '/images/banners/welcome.webp',
    publishedAt: new Date('2026-04-12T00:00:00.000Z'),
  },
  {
    slug: 'terracore',
    file: 'terracore.md',
    title: 'TerraCore: Cómo se vuelve visible lo que antes nadie medía.',
    description: 'TerraCore: plataforma de gestión agroindustrial que centraliza operación, trazabilidad y toma de decisiones en un solo sistema.',
    category: 'saas',
    cover: '/images/banners/terracore.webp',
    publishedAt: new Date('2026-04-29T00:00:00.000Z'),
  },
  {
    slug: 'forgotten-portal-pentesting-dockerlabs',
    file: 'forgotten-portal-pentesting-dockerlabs.md',
    title: 'Forgotten Portal: Cómo se compromete un servidor desde un comentario en el código fuente.',
    description: 'Walkthrough del lab Forgotten_Portal de DockerLabs: file upload, reverse shell y escalación de privilegios hasta root con metodología PTES.',
    category: 'seguridad',
    cover: '/images/banners/pentest-forgotten-portal.webp',
    publishedAt: new Date('2026-04-13T00:00:00.000Z'),
  },
] as const;

async function main() {
  const email = process.env.SEED_AUTHOR_EMAIL ?? process.env.ADMIN_EMAIL;
  if (!email) throw new Error('SEED_AUTHOR_EMAIL o ADMIN_EMAIL es obligatorio para cargar los posts.');

  const author = await db.user.upsert({
    where: { email: email.toLowerCase() },
    update: {},
    create: {
      email: email.toLowerCase(),
      username: process.env.SEED_AUTHOR_USERNAME ?? 'luminaw',
      name: process.env.SEED_AUTHOR_NAME ?? 'Lúmina W',
    },
  });

  for (const post of posts) {
    const raw = await readFile(path.join(process.cwd(), 'prisma', 'seed-content', post.file), 'utf8');
    const body = raw.replace(/^---[\s\S]*?---\s*/, '').trim();
    await db.post.upsert({
      where: { slug: post.slug },
      update: { title: post.title, description: post.description, body, cover: post.cover, category: post.category, status: 'published', publishedAt: post.publishedAt, authorId: author.id },
      create: { slug: post.slug, title: post.title, description: post.description, body, cover: post.cover, category: post.category, status: 'published', publishedAt: post.publishedAt, authorId: author.id },
    });
    console.log(`Seeded ${post.slug}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  await db.$disconnect();
});
