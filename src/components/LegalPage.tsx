import type { ReactNode } from 'react';

export const LEGAL_UPDATED = '29 de septiembre de 2026';

/** Estructura común de la política de privacidad y los términos. */
export function LegalPage({ kicker, title, children }: { kicker: string; title: ReactNode; children: ReactNode }) {
  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">{kicker}</div>
          <h1 className="section-hero__h">{title}</h1>
          <p className="section-hero__sub">Última actualización: {LEGAL_UPDATED}.</p>
        </div>
      </section>
      <section className="page-section">
        <div className="container container--narrow">
          <div className="prose prose--legal">{children}</div>
        </div>
      </section>
    </>
  );
}
