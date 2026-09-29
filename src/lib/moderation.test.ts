import { afterEach, describe, expect, it } from 'vitest';

import { moderateComment } from '@/lib/moderation';

afterEach(() => {
  delete process.env.MODERATION_BLOCKED_TERMS;
  delete process.env.MODERATION_MAX_LINKS;
});

describe('moderateComment', () => {
  it('publishes ordinary comments', () => {
    expect(moderateComment('Una explicación muy útil.')).toEqual({ status: 'published', reason: null });
  });

  it('holds comments containing a blocked term', () => {
    process.env.MODERATION_BLOCKED_TERMS = 'casino';
    expect(moderateComment('Visita nuestro casino')).toEqual({ status: 'pending', reason: 'Término bloqueado: casino' });
  });

  it('matches whole words only', () => {
    // Por defecto se bloquea "spam" y "scam".
    expect(moderateComment('Esto es spam')).toEqual({ status: 'pending', reason: 'Término bloqueado: spam' });
    expect(moderateComment('Sirve como antispam y para espamos')).toEqual({ status: 'published', reason: null });
    expect(moderateComment('SPAM!')).toEqual({ status: 'pending', reason: 'Término bloqueado: spam' });
  });

  it('treats blocked terms as literal text, not as a pattern', () => {
    process.env.MODERATION_BLOCKED_TERMS = 'a.b,(x';
    expect(moderateComment('axb')).toEqual({ status: 'published', reason: null });
    expect(moderateComment('mira a.b aquí')).toEqual({ status: 'pending', reason: 'Término bloqueado: a.b' });
    expect(() => moderateComment('sin problema')).not.toThrow();
  });

  it('holds comments with too many links', () => {
    process.env.MODERATION_MAX_LINKS = '1';
    expect(moderateComment('https://one.test https://two.test')).toEqual({ status: 'pending', reason: 'Demasiados enlaces' });
    expect(moderateComment('solo https://one.test')).toEqual({ status: 'published', reason: null });
  });

  it('allows two links by default', () => {
    expect(moderateComment('https://a.test y http://b.test')).toEqual({ status: 'published', reason: null });
    expect(moderateComment('https://a.test http://b.test https://c.test').status).toBe('pending');
  });
});
