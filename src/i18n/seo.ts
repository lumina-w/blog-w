import type { Metadata } from 'next';

import { LOCALES, OG_LOCALE, type Locale } from './config';
import { absoluteUrl } from './server';

/**
 * `alternates` y `openGraph` de una página: canonical en su idioma y hreflang
 * hacia cada versión. Para un post, cuyo slug cambia de idioma, se pasa
 * `paths` con la ruta interna de cada versión que exista.
 */
export function localizedMetadata(
  locale: Locale,
  internalPath: string,
  paths: Partial<Record<Locale, string>> = {},
): Pick<Metadata, 'alternates'> & { openGraph: { url: string; locale: string; alternateLocale: string[] } } {
  const versions = Object.fromEntries(LOCALES.map((l) => [l, paths[l] ?? (Object.keys(paths).length ? undefined : internalPath)]));
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    const path = versions[l];
    if (path) languages[l] = absoluteUrl(path, l);
  }
  const defaultPath = versions.es ?? versions[locale];
  if (defaultPath) languages['x-default'] = absoluteUrl(defaultPath, versions.es ? 'es' : locale);

  return {
    // `types` se repite aquí porque el `alternates` de una página reemplaza al del layout.
    alternates: {
      canonical: absoluteUrl(versions[locale] ?? internalPath, locale),
      languages,
      types: { 'application/rss+xml': absoluteUrl('/feed.xml', locale) },
    },
    openGraph: {
      url: absoluteUrl(versions[locale] ?? internalPath, locale),
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale && versions[l]).map((l) => OG_LOCALE[l]),
    },
  };
}
