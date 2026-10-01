import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { CATEGORY_IDS } from '@/lib/categories';

import * as postFile from '../../prisma/post-file.mjs';

const { changesFor, localAssets, parsePostFile, splitFrontmatter } = postFile;

const ROOT = path.resolve(__dirname, '../..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');

const VALID = `---
title: "Un módulo financiero para la finca"
date: 2026-10-05
description: "Cómo integramos finanzas con el resto de los módulos de TerraCore."
category: "producto"
tags: [terracore, finanzas]
cover: "/images/posts/modulo-financiero/cover.webp"
---

## Contexto

Texto del post.

![Dashboard](/images/posts/modulo-financiero/dashboard.webp)
`;

describe('parsePostFile', () => {
  it('lee un post válido', () => {
    const { post, errors } = parsePostFile(VALID, 'modulo-financiero.md');
    expect(errors).toBeUndefined();
    expect(post).toMatchObject({
      slug: 'modulo-financiero',
      title: 'Un módulo financiero para la finca',
      category: 'producto',
      tags: ['terracore', 'finanzas'],
      cover: '/images/posts/modulo-financiero/cover.webp',
      featured: undefined,
    });
    expect(post.publishedAt.toISOString()).toBe('2026-10-05T17:00:00.000Z');
  });

  it('respeta una fecha con hora y zona', () => {
    const source = VALID.replace('date: 2026-10-05', 'date: 2026-10-05T09:30:00-05:00');
    expect(parsePostFile(source, 'a-b.md').post.publishedAt.toISOString()).toBe('2026-10-05T14:30:00.000Z');
  });

  it('acepta tags separados por coma sin corchetes y quita duplicados y #', () => {
    const source = VALID.replace('tags: [terracore, finanzas]', 'tags: #ia, ia, seguridad');
    expect(parsePostFile(source, 'a-b.md').post.tags).toEqual(['ia', 'seguridad']);
  });

  it('rechaza frontmatter ausente, categoría, fecha, portada y slug inválidos', () => {
    expect(parsePostFile('sin frontmatter', 'a.md').errors).toHaveLength(1);
    expect(parsePostFile(VALID.replace('"producto"', '"otra"'), 'a.md').errors).toEqual([
      expect.stringContaining('category'),
    ]);
    expect(parsePostFile(VALID.replace('2026-10-05', '05/10/2026'), 'a.md').errors).toEqual([
      expect.stringContaining('date'),
    ]);
    expect(parsePostFile(VALID.replace('"/images/posts/modulo-financiero/cover.webp"', '"//x.com/a.png"'), 'a.md').errors).toEqual([
      expect.stringContaining('cover'),
    ]);
    expect(parsePostFile(VALID, 'Mi Post.md').errors).toEqual([expect.stringContaining('slug')]);
  });

  it('rechaza un post sin contenido', () => {
    const empty = VALID.slice(0, VALID.indexOf('\n---\n') + 5);
    expect(parsePostFile(empty, 'a.md').errors).toEqual([expect.stringContaining('contenido')]);
  });
});

describe('localAssets', () => {
  it('encuentra portada, imágenes Markdown y etiquetas HTML con ruta local', () => {
    const { post } = parsePostFile(
      VALID + '\n<video src="/videos/demo.mp4" controls></video>\n![Externa](https://example.com/a.png)\n',
      'a-b.md',
    );
    expect(localAssets(post).sort()).toEqual([
      '/images/posts/modulo-financiero/cover.webp',
      '/images/posts/modulo-financiero/dashboard.webp',
      '/videos/demo.mp4',
    ]);
  });
});

describe('changesFor', () => {
  const { post } = parsePostFile(VALID, 'modulo-financiero.md');
  const existing = {
    title: post.title,
    description: post.description,
    body: post.body,
    category: post.category,
    cover: post.cover,
    tags: [...post.tags],
    featured: false,
    status: 'published',
    publishedAt: post.publishedAt,
  };

  it('devuelve null si coincide', () => {
    expect(changesFor(existing, post)).toBeNull();
  });

  it('el archivo manda: devuelve solo lo que difiere', () => {
    expect(changesFor({ ...existing, title: 'Editado en el blog', tags: ['x'] }, post)).toEqual({
      title: post.title,
      tags: post.tags,
    });
  });

  it('vuelve a publicar un post que no está publicado y corrige la fecha', () => {
    expect(changesFor({ ...existing, status: 'draft', publishedAt: new Date('2026-01-01') }, post)).toEqual({
      status: 'published',
      publishedAt: post.publishedAt,
    });
  });

  it('no toca el destacado si el archivo no lo define', () => {
    expect(changesFor({ ...existing, featured: true }, post)).toBeNull();
    expect(changesFor({ ...existing, featured: true }, { ...post, featured: false })).toEqual({ featured: false });
  });
});

describe('splitFrontmatter', () => {
  it('normaliza saltos de línea de Windows', () => {
    expect(splitFrontmatter('---\r\ntitle: "x"\r\n---\r\nhola\r\n')).toEqual({ data: { title: 'x' }, body: 'hola\n' });
  });
});

describe('constantes', () => {
  it('las categorías del importador coinciden con las del blog', () => {
    expect(postFile.CATEGORY_IDS).toEqual(CATEGORY_IDS);
  });
});

// Valida los posts reales del repo: un PR con un archivo inválido o una
// imagen que falta falla en CI y no llega a producción.
describe('content/posts', () => {
  const files = existsSync(POSTS_DIR) ? readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')) : [];

  it('cada archivo es válido y sus imágenes existen', () => {
    for (const file of files) {
      const { post, errors } = parsePostFile(readFileSync(path.join(POSTS_DIR, file), 'utf8'), file);
      expect(errors, file).toBeUndefined();
      for (const asset of localAssets(post)) {
        expect(existsSync(path.join(ROOT, 'public', asset)), `${file}: falta public${asset}`).toBe(true);
      }
    }
  });
});
