const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

// Las fechas se muestran en hora de Colombia: el server de Vercel corre en
// UTC y un post publicado a las 9 p. m. saldría con el día siguiente.
const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Bogota',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function dateParts(value: Date | string) {
  const parts = partsFormatter.formatToParts(new Date(value));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { day: get('day'), month: get('month') - 1, year: get('year') };
}

/** "28 abr 26" */
export function fmtDate(value: Date | string): string {
  const { day, month, year } = dateParts(value);
  return `${day} ${MONTHS_SHORT[month]} ${String(year).slice(2)}`;
}

/** "28 de abril, 2026" */
export function fmtDateLong(value: Date | string): string {
  const { day, month, year } = dateParts(value);
  return `${day} de ${MONTHS_LONG[month]}, ${year}`;
}

export function yearOf(value: Date | string): number {
  return dateParts(value).year;
}

const relative = new Intl.RelativeTimeFormat('es', { numeric: 'always' });

/** "hace 2 días", "ahora" */
export function fmtRelative(value: Date | string, now: Date = new Date()): string {
  const seconds = Math.round((new Date(value).getTime() - now.getTime()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return 'ahora';
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), 'hour');
  if (abs < 86400 * 30) return relative.format(Math.round(seconds / 86400), 'day');
  if (abs < 86400 * 365) return relative.format(Math.round(seconds / (86400 * 30)), 'month');
  return relative.format(Math.round(seconds / (86400 * 365)), 'year');
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0] ?? '';
  const last = words.length > 1 ? (words[words.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
}

export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}
