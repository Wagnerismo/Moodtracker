export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Fecha local sin hora. */
export function today(): Date {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Clave AAAA-MM-DD con la que se guarda cada día. */
export function keyOf(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function fromKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** "sábado 19" */
export const shortLabel = (d: Date) => DIAS[d.getDay()] + ' ' + d.getDate();

/** "Hoy, sábado 19 de diciembre" o "Viernes 18 de diciembre" */
export function longLabel(d: Date): string {
  const base = DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  return keyOf(d) === keyOf(today()) ? 'Hoy, ' + base : cap(base);
}

export function greeting(d = new Date()): string {
  const h = d.getHours();
  if (h < 5 || h >= 19) return 'Buenas noches.';
  if (h < 12) return 'Buenos días.';
  return 'Buenas tardes.';
}

export const isNight = (d = new Date()) => d.getHours() >= 19 || d.getHours() < 5;
