import { describe, expect, it } from 'vitest';

import { calculateReadTime, isValidUsername, normalizeUsername, slugify } from '@/lib/utils';

describe('utils', () => {
  it('creates stable slugs from Spanish titles', () => {
    expect(slugify('Qué construimos en Lúmina W')).toBe('que-construimos-en-lumina-w');
  });

  it('normalizes and validates usernames', () => {
    expect(normalizeUsername('Valentina Ramírez')).toBe('valentina-ramirez');
    expect(isValidUsername('valentina-ramirez')).toBe(true);
    expect(isValidUsername('x')).toBe(false);
  });

  it('enforces the minimum reading time', () => {
    expect(calculateReadTime('corto')).toBe(3);
    expect(calculateReadTime(Array.from({ length: 401 }, () => 'palabra').join(' '))).toBe(3);
  });
});
