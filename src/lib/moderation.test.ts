import { describe, expect, it } from 'vitest';

import { moderateComment } from '@/lib/moderation';

describe('moderateComment', () => {
  it('publishes ordinary comments', () => {
    expect(moderateComment('Una explicación muy útil.')).toEqual({ status: 'published', reason: null });
  });

  it('queues comments containing blocked terms', () => {
    process.env.MODERATION_BLOCKED_TERMS = 'casino';
    expect(moderateComment('Visita nuestro casino')).toEqual({ status: 'pending', reason: 'Término bloqueado: casino' });
    delete process.env.MODERATION_BLOCKED_TERMS;
  });

  it('queues comments with too many links', () => {
    process.env.MODERATION_MAX_LINKS = '1';
    expect(moderateComment('https://one.test https://two.test')).toEqual({ status: 'pending', reason: 'Demasiados enlaces' });
    delete process.env.MODERATION_MAX_LINKS;
  });
});
