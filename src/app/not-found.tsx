import { IconArrowLeft } from '@/components/icons';
import Link from '@/i18n/client';
import { getT } from '@/i18n/server';

export default async function NotFound() {
  const { t } = await getT();
  const copy = t.common.notFound;
  return (
    <section className="section-hero">
      <div className="container">
        <div className="section-hero__kicker">404</div>
        <h1 className="section-hero__h">
          {copy.before} <em>{copy.em}</em>
          {copy.after}
        </h1>
        <p className="section-hero__sub">{copy.text}</p>
        <div className="section-hero__meta">
          <Link href="/" className="article__back" style={{ marginBottom: 0 }}>
            <IconArrowLeft size={13} stroke={2} /> {copy.back}
          </Link>
        </div>
      </div>
    </section>
  );
}
