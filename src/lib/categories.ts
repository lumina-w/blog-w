export const CATEGORIES = [
  {
    id: 'ia',
    slug: 'ai',
    name: 'IA',
    blurb: 'Novedades, herramientas y cómo usamos IA para construir y operar software. Sin hype, con casos reales.',
  },
  {
    id: 'producto',
    slug: 'product',
    name: 'Producto',
    blurb: 'Lo que construimos en Lúmina W: TerraCore, OKroot y lo que viene. Decisiones, métricas y aprendizajes.',
  },
  {
    id: 'diseno',
    slug: 'design',
    name: 'Diseño',
    blurb: 'Interfaces, sistemas de diseño y experiencia de uso. Lo que hace que un producto se entienda sin manual.',
  },
  {
    id: 'desarrollo',
    slug: 'development',
    name: 'Desarrollo',
    blurb: 'Full stack, backend y APIs. Decisiones técnicas que envejecen bien y aguantan producción.',
  },
  {
    id: 'seguridad',
    slug: 'security',
    name: 'Seguridad',
    blurb: 'AppSec, pentesting y seguridad desde el diseño. Lo que no se ve hasta que duele.',
  },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];
export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as CategoryId[];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

/** Category listing sort (`?sort=`); `recent` is the default. */
export const CATEGORY_SORTS = ['recent', 'popular', 'long-read'] as const;
export type CategorySort = (typeof CATEGORY_SORTS)[number];

export function parseCategorySort(value: string | undefined): CategorySort {
  return CATEGORY_SORTS.find((s) => s === value) ?? 'recent';
}

export function isCategoryId(id: string): id is CategoryId {
  return CATEGORY_IDS.includes(id as CategoryId);
}
