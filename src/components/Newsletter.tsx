'use client';

import { useState } from 'react';

import { IconArrowRight } from '@/components/icons';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setMessage('');
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    if (res?.ok) {
      setStatus('sent');
      return;
    }
    const data = (await res?.json().catch(() => null)) as { error?: string } | null;
    setStatus('error');
    setMessage(data?.error ?? 'No pudimos suscribirte. Intenta de nuevo.');
  }

  return (
    <section className="newsletter surface-dark">
      <div className="container">
        <div className="newsletter__grid">
          <div>
            <div className="eyebrow" style={{ color: 'var(--brand-light)', marginBottom: '16px' }}>
              Newsletter
            </div>
            <h2>Lo que construimos. Lo que rompemos. En tu inbox.</h2>
            <p>
              Posts nuevos, post-mortems y decisiones técnicas de Lúmina W. Sin marketing, sin &quot;5 tips para 10x
              developers&quot;. Solo lo que hicimos.
            </p>
          </div>
          <div>
            <form className="newsletter__form" onSubmit={onSubmit}>
              <label htmlFor="newsletter-email" className="sr-only">
                Correo
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="tu@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" disabled={status === 'sending' || status === 'sent'}>
                {status === 'sent' ? (
                  'Suscrito ✓'
                ) : (
                  <>
                    Suscribirme <IconArrowRight size={14} stroke={2} />
                  </>
                )}
              </button>
            </form>
            {status === 'error' && (
              <p className="newsletter__status" role="alert">
                {message}
              </p>
            )}
            <p className="newsletter__terms">
              Solo cuando hay post nuevo. Cancelas con un click. Nunca compartimos tu correo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
