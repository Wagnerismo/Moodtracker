// Colores tomados del prototipo de diseño (variables .t-oscuro y .t-claro).
export type Theme = {
  dark: boolean;
  bg: string;
  fg: string;
  fg2: string;
  muted: string;
  card: string;
  cardBorder: string;
  chip: string;
  line: string;
  tagBg: string;
  tagFg: string;
  heroBg: string;
  heroFg: string;
  heroChip: string;
  heroChipFg: string;
  teal: string;
  track: string;
};

export const oscuro: Theme = {
  dark: true,
  bg: '#0E0E0F',
  fg: '#F4F4F5',
  fg2: '#C9C9CC',
  muted: '#9B9BA0',
  card: 'rgba(255,255,255,0.06)',
  cardBorder: 'rgba(255,255,255,0.11)',
  chip: 'rgba(255,255,255,0.07)',
  line: 'rgba(255,255,255,0.12)',
  tagBg: 'rgba(255,255,255,0.08)',
  tagFg: '#E4E4E7',
  heroBg: '#E4E4E7',
  heroFg: '#111112',
  heroChip: 'rgba(17,17,18,0.88)',
  heroChipFg: '#F4F4F5',
  teal: '#C9C9CC',
  track: 'rgba(127,127,127,0.25)',
};

export const claro: Theme = {
  dark: false,
  bg: '#EBEBED',
  fg: '#111112',
  fg2: '#3A3A3D',
  muted: '#6A6A70',
  card: 'rgba(255,255,255,0.7)',
  cardBorder: 'rgba(255,255,255,0.95)',
  chip: 'rgba(255,255,255,0.6)',
  line: 'rgba(17,17,18,0.12)',
  tagBg: 'rgba(17,17,18,0.06)',
  tagFg: '#2A2A2D',
  heroBg: '#1C1C1E',
  heroFg: '#F4F4F5',
  heroChip: 'rgba(255,255,255,0.14)',
  heroChipFg: '#F4F4F5',
  teal: '#3A3A3D',
  track: 'rgba(127,127,127,0.25)',
};

/** Mezcla el color de texto con transparencia, para pintar el calendario por ánimo. */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
}
