import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Privado o sin valor para buscadores: API, cuenta, editor, panel,
        // notificaciones, pantallas de auth y resultados de búsqueda.
        disallow: ['/api/', '/admin', '/me', '/write', '/notifications', '/auth/', '/search'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
