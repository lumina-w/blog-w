import type { MetadataRoute } from 'next';

import { LOCALES } from '@/i18n/config';
import { toPublicPath } from '@/i18n/paths';
import { SITE_URL } from '@/lib/site';

// Privado o sin valor para buscadores: cuenta, editor, panel, notificaciones,
// pantallas de auth y resultados de búsqueda, en la ruta de cada idioma.
const PRIVATE_PATHS = ['/admin', '/me', '/write', '/notifications', '/auth/', '/search'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', ...LOCALES.flatMap((locale) => PRIVATE_PATHS.map((path) => toPublicPath(path, locale)))],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
