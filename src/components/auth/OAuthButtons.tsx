'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';

import { IconGithub, IconGoogle, IconLinkedin } from '@/components/icons';

export type OAuthProvider = { id: string; name: string };

const ICONS: Record<string, typeof IconGoogle> = {
  google: IconGoogle,
  github: IconGithub,
  linkedin: IconLinkedin,
};

export function OAuthButtons({ providers, callbackUrl }: { providers: OAuthProvider[]; callbackUrl: string }) {
  if (providers.length === 0) return null;
  return (
    <>
      <div className="divider">o continúa con</div>
      <div className="oauth-list">
        {providers.map((p) => {
          const Icon = ICONS[p.id];
          return (
            <button
              key={p.id}
              type="button"
              className="btn-secondary oauth-btn"
              onClick={() => signIn(p.id, { callbackUrl })}
            >
              {Icon && <Icon size={16} />} {p.name}
            </button>
          );
        })}
      </div>
      <span className="field__hint">
        Al continuar aceptas los <Link href="/terminos">Términos</Link> y la{' '}
        <Link href="/privacidad">Política de privacidad</Link>.
      </span>
    </>
  );
}
