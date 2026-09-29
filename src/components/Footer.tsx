import Link from 'next/link';

import { CATEGORIES } from '@/lib/categories';
import type { AuthorSummary } from '@/lib/posts';
import { SITE } from '@/lib/site';

export function Footer({ authors }: { authors: AuthorSummary[] }) {
  return (
    <footer className="footer surface-dark">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Link className="footer__mark" href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-mark.png" alt="" />
              <span>Lúmina W · Blog</span>
            </Link>
            <p className="footer__copy">
              Escribimos sobre lo que construimos, lo que rompemos y lo que descubrimos. Sin filtro corporativo.
            </p>
          </div>
          <div className="footer__col">
            <h4>Categorías</h4>
            <ul>
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.id}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h4>Autores</h4>
            <ul>
              {authors.map((a) => (
                <li key={a.id}>
                  <Link href={`/profile/${a.username}`}>{a.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h4>Lúmina W</h4>
            <ul>
              <li>
                <a href={SITE.mainSite} target="_blank" rel="noopener noreferrer">
                  Sitio principal ↗
                </a>
              </li>
              {SITE.products.map((p) => (
                <li key={p.name}>
                  <a href={p.href} target="_blank" rel="noopener noreferrer">
                    {p.name} ↗
                  </a>
                </li>
              ))}
              <li>
                <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                  Contacto
                </a>
              </li>
              <li>
                <a href="/feed.xml">RSS</a>
              </li>
              <li>
                <Link href="/privacidad">Privacidad</Link>
              </li>
              <li>
                <Link href="/terminos">Términos</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <span>
            © {SITE.brand} {new Date().getFullYear()} · {SITE.location}
          </span>
          <a href={`mailto:${SITE.email}`} style={{ color: 'inherit' }}>
            {SITE.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
