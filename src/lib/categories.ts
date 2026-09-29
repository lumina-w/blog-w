export const CATEGORIES = [
  {
    id: 'ia',
    name: 'IA',
    blurb: 'Novedades, herramientas y cómo usamos IA para construir y operar software. Sin hype, con casos reales.',
  },
  {
    id: 'producto',
    name: 'Producto',
    blurb: 'Lo que construimos en Lúmina W: TerraCore, OKroot y lo que viene. Decisiones, métricas y aprendizajes.',
  },
  {
    id: 'diseno',
    name: 'Diseño',
    blurb: 'Interfaces, sistemas de diseño y experiencia de uso. Lo que hace que un producto se entienda sin manual.',
  },
  {
    id: 'desarrollo',
    name: 'Desarrollo',
    blurb: 'Full stack, backend y APIs. Decisiones técnicas que envejecen bien y aguantan producción.',
  },
  {
    id: 'seguridad',
    name: 'Seguridad',
    blurb: 'AppSec, pentesting y seguridad desde el diseño. Lo que no se ve hasta que duele.',
  },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as CategoryId[];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

/** Orden del listado de una categoría (`?orden=`); `recientes` es el de por defecto. */
export const CATEGORY_SORTS = ['recientes', 'populares', 'lectura'] as const;
export type CategorySort = (typeof CATEGORY_SORTS)[number];

export function parseCategorySort(value: string | undefined): CategorySort {
  return CATEGORY_SORTS.find((s) => s === value) ?? 'recientes';
}

export function isCategoryId(id: string): id is CategoryId {
  return CATEGORY_IDS.includes(id as CategoryId);
}
