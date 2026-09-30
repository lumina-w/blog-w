'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  IconBell,
  IconClose,
  IconMenu,
  IconPen,
  IconSearch,
} from '@/components/icons';
import { SearchOverlay } from '@/components/SearchOverlay';
import { CATEGORIES } from '@/lib/categories';
import { SITE } from '@/lib/site';

export type NavUser = {
  name: string;
  username: string;
  avatar: string | null;
  initials: string;
  isAdmin: boolean;
};

export function Nav({ user, unread }: { user: NavUser | null; unread: number }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Cmd+K / Ctrl+K abre la búsqueda.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen(false);
        setSearchOpen((s) => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Cierra menús al navegar.
  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const logout = () => signOut({ callbackUrl: '/' });
  const isCategory = (slug: string) => pathname === `/category/${slug}`;

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav__inner">
          <div className="nav__brand">
            <a className="nav__brand-link" href={SITE.mainSite} aria-label="Lúmina W, sitio principal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-mark.png" alt="" />
              <span className="nav__wordmark">Lúmina W</span>
            </a>
            <span className="nav__sep" />
            <Link className="nav__blogmark" href="/" aria-label="Blog, inicio">
              Blog
            </Link>
          </div>
          <nav className="nav__links" aria-label="Categorías">
            <Link className={`nav__link ${pathname === '/' ? 'active' : ''}`} href="/">
              Inicio
            </Link>
            {CATEGORIES.map((c) => (
              <Link key={c.id} className={`nav__link ${isCategory(c.slug) ? 'active' : ''}`} href={`/category/${c.slug}`}>
                {c.name}
              </Link>
            ))}
          </nav>
          <div className="nav__cta">
            <button
              className="nav__search-btn"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              aria-label="Buscar"
            >
              <IconSearch size={14} /> <span className="nav__search-label">Buscar</span> <kbd>⌘K</kbd>
            </button>

            {user ? (
              <>
                <Link className="nav__btn nav__cta-desktop" href="/write">
                  <IconPen size={13} stroke={2} /> Escribir
                </Link>
                <Link
                  className="nav__icon-btn nav__cta-desktop"
                  href="/notifications"
                  aria-label={unread > 0 ? `Notificaciones, ${unread} sin leer` : 'Notificaciones'}
                >
                  <IconBell size={15} />
                  {unread > 0 && <span className="nav__badge">{unread > 99 ? '99+' : unread}</span>}
                </Link>
                <div className="nav__user nav__cta-desktop" ref={menuRef}>
                  <button
                    className="nav__avatar-btn"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    aria-label="Menú de cuenta"
                  >
                    {user.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
                    ) : (
                      user.initials
                    )}
                  </button>
                  {menuOpen && (
                    <div className="nav__menu" role="menu">
                      <div className="nav__menu-head">
                        <div className="nav__menu-name">{user.name}</div>
                        <div className="nav__menu-user">@{user.username}</div>
                      </div>
                      <Link href={`/profile/${user.username}`} role="menuitem">
                        Mi perfil
                      </Link>
                      <Link href="/me" role="menuitem">
                        Mi cuenta y posts
                      </Link>
                      <Link href="/write" role="menuitem">
                        Escribir un post
                      </Link>
                      {user.isAdmin && (
                        <Link href="/admin" role="menuitem">
                          Panel de aprobación
                        </Link>
                      )}
                      <button type="button" onClick={logout} role="menuitem">
                        Cerrar sesión
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link className="nav__auth-link nav__cta-desktop" href="/auth/signin">
                  Iniciar sesión
                </Link>
                <Link className="nav__btn nav__cta-desktop" href="/auth/register">
                  Crear cuenta
                </Link>
              </>
            )}

            <button
              className="nav__icon-btn nav__toggle"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileOpen ? <IconClose size={16} /> : <IconMenu size={16} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="nav__mobile">
            <div className="container">
              <nav className="nav__mobile-links" aria-label="Menú">
                <Link href="/" className={pathname === '/' ? 'active' : ''}>
                  Inicio
                </Link>
                {CATEGORIES.map((c) => (
                  <Link key={c.id} href={`/category/${c.slug}`} className={isCategory(c.slug) ? 'active' : ''}>
                    {c.name}
                  </Link>
                ))}
                {user && (
                  <>
                    <Link href="/write">Escribir un post</Link>
                    <Link href="/notifications">Notificaciones{unread > 0 ? ` (${unread})` : ''}</Link>
                    <Link href={`/profile/${user.username}`}>Mi perfil</Link>
                    <Link href="/me">Mi cuenta y posts</Link>
                    {user.isAdmin && <Link href="/admin">Panel de aprobación</Link>}
                    <button type="button" onClick={logout}>
                      Cerrar sesión
                    </button>
                  </>
                )}
              </nav>
              {!user && (
                <div className="nav__mobile-auth">
                  <Link className="btn-primary btn-sm" href="/auth/register">
                    Crear cuenta
                  </Link>
                  <Link className="btn-secondary btn-sm" href="/auth/signin">
                    Iniciar sesión
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}
