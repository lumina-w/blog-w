import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-32 text-center sm:px-6">
      <p className="text-sm font-semibold tracking-widest text-brand uppercase">404</p>
      <h1 className="font-heading text-4xl font-bold text-text-primary">Página no encontrada</h1>
      <p className="text-text-muted">No encontramos lo que buscabas.</p>
      <Link href="/" className="btn-primary">
        Volver al blog
      </Link>
    </div>
  );
}
