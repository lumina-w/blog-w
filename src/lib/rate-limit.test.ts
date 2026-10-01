import { describe, expect, it } from 'vitest';

import { clientIp, HOUR, MINUTE, rateLimitMessage, rulesFor } from '@/lib/rate-limit';

describe('clientIp', () => {
  it('takes the first address of x-forwarded-for', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' });
    expect(clientIp(headers)).toBe('203.0.113.7');
  });

  it('falls back to x-real-ip and then to "unknown"', () => {
    expect(clientIp(new Headers({ 'x-real-ip': '198.51.100.4' }))).toBe('198.51.100.4');
    expect(clientIp(new Headers())).toBe('unknown');
  });

  it('reads the plain header objects NextAuth passes to authorize()', () => {
    expect(clientIp({ 'x-forwarded-for': '203.0.113.9' })).toBe('203.0.113.9');
    expect(clientIp({ 'x-forwarded-for': ['203.0.113.9', '10.0.0.1'] })).toBe('203.0.113.9');
    expect(clientIp({})).toBe('unknown');
  });
});

describe('rateLimitMessage', () => {
  const now = new Date('2026-09-29T12:00:00.000Z');
  it('rounds up to whole minutes, minimum one', () => {
    expect(rateLimitMessage({ resetAt: new Date(now.getTime() + 10 * 1000) }, 'es', now)).toContain('1 minuto.');
    expect(rateLimitMessage({ resetAt: new Date(now.getTime() + 61 * 1000) }, 'es', now)).toContain('2 minutos.');
  });
});

describe('rulesFor', () => {
  it('builds one rule per identifier that the action limits', () => {
    const rules = rulesFor(
      'register',
      { perIp: [15, HOUR], perEmail: [3, HOUR] },
      { ip: '1.2.3.4', email: 'a@x.co', userId: 'u1' },
    );
    expect(rules).toEqual([
      { key: 'register:ip:1.2.3.4', limit: 15, windowMs: HOUR },
      { key: 'register:email:a@x.co', limit: 3, windowMs: HOUR },
    ]);
  });

  it('skips rules whose identifier is missing', () => {
    expect(rulesFor('comment', { perUser: [10, HOUR] }, {})).toEqual([]);
    expect(rulesFor('login', { perIp: [30, 15 * MINUTE] }, { ip: '1.2.3.4' })).toHaveLength(1);
  });
});
