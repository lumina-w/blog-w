import Link from 'next/link';

import { IconArrowLeft } from '@/components/icons';

export default function NotFound() {
  return (
    <section className="section-hero">
      <div className="container">
        <div className="section-hero__kicker">404</div>
        <h1 className="section-hero__h">
          Aquí no hay <em>nada</em>.
        </h1>
        <p className="section-hero__sub">No encontramos lo que buscabas. Puede que el post se haya movido o que el link esté mal.</p>
        <div className="section-hero__meta">
          <Link href="/" className="article__back" style={{ marginBottom: 0 }}>
            <IconArrowLeft size={13} stroke={2} /> Volver al blog
          </Link>
        </div>
      </div>
    </section>
  );
}
