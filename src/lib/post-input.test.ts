import { describe, expect, it } from 'vitest';

import { parseAction, parsePostInput } from '@/lib/post-input';
import type { CurrentUser } from '@/lib/session';

const valid = {
  title: 'Un buen título',
  description: 'Una descripción suficientemente larga.',
  body: '## Hola\n\ntexto',
  category: 'ia',
  tags: ['IA', '#Pruebas', 'ia', ''],
  cover: '',
};

const user = (isAdmin: boolean) => ({ isAdmin }) as CurrentUser;

describe('parsePostInput', () => {
  it('normalizes a valid post', () => {
    const { data, error } = parsePostInput({ ...valid, body: 'a\r\nb' });
    expect(error).toBeUndefined();
    expect(data).toMatchObject({ title: 'Un buen título', category: 'ia', cover: null, body: 'a\nb' });
    // sin "#", sin vacíos, sin repetidos exactos
    expect(data?.tags).toEqual(['IA', 'Pruebas', 'ia']);
  });

  it.each([
    ['título corto', { title: 'ab' }],
    ['título largo', { title: 'a'.repeat(161) }],
    ['descripción corta', { description: 'corta' }],
    ['descripción larga', { description: 'a'.repeat(301) }],
    ['sin cuerpo', { body: '   ' }],
    ['categoría inválida', { category: 'saas' }],
    ['portada http', { cover: 'http://x.test/a.png' }],
    ['portada protocolo relativo', { cover: '//x.test/a.png' }],
    ['portada javascript', { cover: 'javascript:alert(1)' }],
  ])('rejects %s', (_name, patch) => {
    const { data, error } = parsePostInput({ ...valid, ...patch });
    expect(data).toBeUndefined();
    expect(error).toBeTruthy();
  });

  it('accepts https and root-relative covers', () => {
    expect(parsePostInput({ ...valid, cover: 'https://x.test/a.png' }).data?.cover).toBe('https://x.test/a.png');
    expect(parsePostInput({ ...valid, cover: '/images/a.webp' }).data?.cover).toBe('/images/a.webp');
  });

  it('caps the number of tags', () => {
    const tags = Array.from({ length: 12 }, (_, i) => `tag${i}`);
    expect(parsePostInput({ ...valid, tags }).data?.tags).toHaveLength(8);
  });
});

describe('parseAction', () => {
  it('lets everyone save a draft or submit', () => {
    expect(parseAction('draft', user(false))).toBe('draft');
    expect(parseAction('submit', user(false))).toBe('submit');
  });

  it('only lets the admin publish directly', () => {
    expect(parseAction('publish', user(false))).toBeNull();
    expect(parseAction('publish', user(true))).toBe('publish');
  });

  it('rejects anything else', () => {
    expect(parseAction('approve', user(true))).toBeNull();
    expect(parseAction(undefined, user(true))).toBeNull();
  });
});
