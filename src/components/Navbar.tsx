'use client';

import Image from 'next/image';
import Link from 'next/link';
import { signIn, signOut, useSession } from 'next-auth/react';

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-light bg-card/90 backdrop-blur-sm">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <div className="flex min-w-0 items-center gap-1">
          <a
            href="https://luminaw.co"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ir a luminaw.co"
            className="shrink-0"
          >
            <Image src="/brand/logo.webp" alt="Lúmina W" width={32} height={32} className="h-8 w-auto" />
          </a>
          <span className="hidden select-none text-light/40 sm:inline">/</span>
          <Link href="/" className="nav-link">
            Blog
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {status === 'authenticated' && session?.user ? (
            <div className="flex items-center gap-3">
              <Link href={`/profile/${session.user.username}`} className="flex items-center gap-2">
                {session.user.image && (
                  <Image
                    src={session.user.image}
                    alt={session.user.name ?? 'Perfil'}
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                )}
                <span className="nav-link">{session.user.name}</span>
              </Link>
              <button type="button" onClick={() => signOut()} className="link">
                Salir
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => signIn()} className="btn-ghost">
              Entrar
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
