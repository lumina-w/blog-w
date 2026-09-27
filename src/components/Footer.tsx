import Image from 'next/image';

import { NewsletterForm } from '@/components/NewsletterForm';

const developer = {
  logo: '/brand/logo-w-sm.png',
  portfolio: 'https://wavival.dev',
};

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer aria-label="Pie de página" className="mt-24 border-t border-light bg-card">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-4 sm:w-1/2">
            <Image src="/brand/logo.webp" alt="Logo de Lúmina W" width={80} height={32} className="w-20" />
            <p className="font-body text-sm">Creamos software. Los negocios lo rentan.</p>
            <div className="flex items-center gap-1">
              <p className="font-body text-xs">Desarrollado por:</p>
              <a
                href={developer.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="link text-xs! lowercase! italic"
              >
                @wavival
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <p className="font-heading text-sm font-semibold tracking-widest uppercase">Síguenos</p>
            <div className="flex items-center gap-4">
              <a href="https://instagram.com/luminaw.co" target="_blank" rel="noopener noreferrer">
                <Image src="/icons/ui/instagram.svg" alt="Instagram" width={24} height={24} className="h-6 w-6" />
              </a>
              <a href="https://linkedin.com/company/lumina-w" target="_blank" rel="noopener noreferrer">
                <Image src="/icons/ui/linkedin.svg" alt="LinkedIn" width={24} height={24} className="h-6 w-6" />
              </a>
              <a href="https://wa.me/573108283088" target="_blank" rel="noopener noreferrer">
                <Image src="/icons/ui/whatsapp.svg" alt="WhatsApp" width={24} height={24} className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-xl bg-light p-5">
          <p className="mb-3 font-heading text-sm font-semibold text-text-primary">Recibe nuevas publicaciones</p>
          <NewsletterForm />
        </div>

        <div className="border-t border-light pt-6">
          <p className="text-center text-xs text-text-muted">
            © {year} Lúmina W · Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
