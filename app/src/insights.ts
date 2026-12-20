// Cálculos del "ajá": patrones, racha y chips. Funciones puras, fáciles de probar.
import { Dia } from './storage';
import { addDays, keyOf, today, fromKey } from './dates';

export const DIAS_PARA_PATRONES = 7;

export type Chip = { label?: string; value: string };

/** Respuestas de un día como chips, en el mismo orden que el prototipo. */
export function chipsDe(d: Dia, conAnimo = true): Chip[] {
  const out: Chip[] = [];
  if (conAnimo && typeof d.mood === 'number') out.push({ label: 'Ánimo', value: d.mood + '/10' });
  if (typeof d.energy === 'number') out.push({ label: 'Energía', value: d.energy + '/10' });
  if (d.noSleep) out.push({ label: 'Sueño', value: 'No dormí' });
  else if (typeof d.sleep === 'number') out.push({ label: 'Sueño', value: d.sleep + '/5' + (d.hours ? ' · ' + d.hours + ' h' : '') });
  if (typeof d.calm === 'number') out.push({ label: 'Tensión', value: d.calm + '/5' });
  d.emo.forEach((e) => out.push({ value: e }));
  d.tags.filter((t) => t !== 'ninguno').forEach((t) => out.push({ value: t }));
  return out;
}

/** Días seguidos registrados, contando desde hoy hacia atrás. */
export function racha(todos: Record<string, Dia>, desde = today()): number {
  let n = 0;
  while (todos[keyOf(addDays(desde, -n))]) n++;
  return n;
}

const FRASE: Record<string, string> = {
  ejercicio: 'haces ejercicio', 'dormí mal': 'duermes mal', 'dormí bien': 'duermes bien', alcohol: 'tomas alcohol',
  cafeína: 'tomas cafeína', 'vida social': 'ves gente', trabajo: 'trabajas', pantallas: 'pasas mucho tiempo en pantallas',
  'aire libre': 'sales al aire libre', 'tiempo en familia': 'pasas tiempo en familia', siesta: 'duermes siesta',
  meditación: 'meditas', estudio: 'estudias', pareja: 'compartes con tu pareja',
};

/** Etiquetas de un día, más las que se deducen solas (sueño y fin de semana). */
function etiquetasDe(key: string, d: Dia): string[] {
  const t = d.tags.filter((x) => x !== 'ninguno');
  if (!t.includes('dormí bien') && !t.includes('dormí mal')) {
    const q = d.noSleep ? 1 : d.sleep;
    if (typeof q === 'number') {
      if (q <= 2) t.push('dormí mal');
      else if (q >= 4) t.push('dormí bien');
    }
  }
  const wd = fromKey(key).getDay();
  if (wd === 0 || wd === 6) t.push('fin de semana');
  return t;
}

export type Patron = {
  etiqueta: string;
  diferencia: number; // puntos de ánimo, con signo
  promedioCon: number;
  promedioSin: number;
  diasCon: number;
  diasSin: number;
  frase: string;
};

const media = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
export const fmt = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',');

/**
 * Compara el ánimo promedio de los días con y sin cada etiqueta.
 * Necesita 7 días, al menos 3 con y 3 sin la etiqueta, y 1 punto de diferencia.
 * Son relaciones en los datos, no causas.
 */
export function patrones(todos: Record<string, Dia>, max = 3): Patron[] {
  const keys = Object.keys(todos);
  if (keys.length < DIAS_PARA_PATRONES) return [];
  const et: Record<string, string[]> = {};
  keys.forEach((k) => (et[k] = etiquetasDe(k, todos[k])));
  const todas = [...new Set(Object.values(et).flat())];
  const out: Patron[] = [];
  for (const t of todas) {
    const con = keys.filter((k) => et[k].includes(t)).map((k) => todos[k].mood as number);
    const sin = keys.filter((k) => !et[k].includes(t)).map((k) => todos[k].mood as number);
    if (con.length < 3 || sin.length < 3) continue;
    const d = media(con) - media(sin);
    if (Math.abs(d) < 1) continue;
    const v = fmt(Math.abs(d));
    const sujeto = t === 'fin de semana' ? 'Los fines de semana' : 'Los días que ' + (FRASE[t] || 'marcas ' + t);
    out.push({
      etiqueta: t, diferencia: d, promedioCon: media(con), promedioSin: media(sin), diasCon: con.length, diasSin: sin.length,
      frase: `${sujeto}, tu ánimo fue ${v} ${v === '1' ? 'punto' : 'puntos'} más ${d > 0 ? 'alto' : 'bajo'}.`,
    });
  }
  return out.sort((a, b) => Math.abs(b.diferencia) - Math.abs(a.diferencia)).slice(0, max);
}
