import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Theme, oscuro } from './theme';
import { Chip } from './insights';

export const ThemeCtx = createContext<{ t: Theme; toggle: () => void }>({ t: oscuro, toggle: () => {} });
export const useTheme = () => useContext(ThemeCtx).t;

export function Mono({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: 'monospace', fontSize: 13, letterSpacing: 1, color: t.teal, fontWeight: '500' }, style]}>{children}</Text>;
}

export function H1({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={{ fontSize: 32, fontWeight: '600', color: t.fg, letterSpacing: -0.3 }}>{children}</Text>;
}

export function Body({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ fontSize: 15, lineHeight: 21, color: muted ? t.muted : t.fg }, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, { backgroundColor: t.card, borderColor: t.cardBorder }, style]}>{children}</View>;
}

/** Tarjeta destacada (invierte colores), como la del día registrado. */
export function Hero({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, { backgroundColor: t.heroBg, borderColor: t.heroBg }, style]}>{children}</View>;
}

export function Btn({ label, onPress, kind = 'primary', disabled, style }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'hero'; disabled?: boolean; style?: ViewStyle }) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.fg : kind === 'hero' ? t.heroChip : t.chip;
  const fg = kind === 'primary' ? t.bg : kind === 'hero' ? t.heroChipFg : t.fg;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: kind === 'secondary' ? t.line : bg, opacity: disabled ? 0.35 : pressed ? 0.8 : 1 }, style]}>
      <Text style={{ color: fg, fontSize: 16, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, on, onPress, small }: { label: string; on: boolean; onPress: () => void; small?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}
      style={[s.pill, small && { minHeight: 40, paddingHorizontal: 13 }, { backgroundColor: on ? t.fg : t.chip, borderColor: on ? t.fg : t.line }]}>
      <Text style={{ color: on ? t.bg : t.fg, fontSize: small ? 14 : 15, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

/** Grilla de números (escala 1-5 o 1-10). */
export function Scale({ n, value, onPick, low, high }: { n: number; value: number | null; onPick: (v: number) => void; low: string; high: string }) {
  const t = useTheme();
  return (
    <Card>
      <View style={s.grid}>
        {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
          <Pressable key={v} accessibilityRole="button" accessibilityLabel={String(v)} accessibilityState={{ selected: value === v }} onPress={() => onPick(v)}
            style={[s.tile, { backgroundColor: value === v ? t.fg : t.chip, borderColor: value === v ? t.fg : t.line }]}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: value === v ? t.bg : t.fg }}>{v}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.legend}>
        <Text style={{ fontSize: 13, color: t.muted }}>{low}</Text>
        <Text style={{ fontSize: 13, color: t.muted }}>{high}</Text>
      </View>
    </Card>
  );
}

/** Chip "Ánimo | 7/10" o solo "calma". */
export function ChipView({ c, hero }: { c: Chip; hero?: boolean }) {
  const t = useTheme();
  const fg = hero ? t.heroChipFg : t.tagFg;
  return (
    <View style={[s.chip, { backgroundColor: hero ? t.heroChip : t.tagBg }]}>
      {c.label ? (
        <>
          <Text style={{ color: fg, fontSize: 14, fontWeight: '500' }}>{c.label}</Text>
          <View style={{ width: 1, height: 12, backgroundColor: fg, opacity: 0.4 }} />
        </>
      ) : null}
      <Text numberOfLines={1} style={{ color: fg, fontSize: 14, fontWeight: '700' }}>{c.value}</Text>
    </View>
  );
}

export function Chips({ chips, hero }: { chips: Chip[]; hero?: boolean }) {
  return <View style={s.wrap}>{chips.map((c, i) => <ChipView key={i} c={c} hero={hero} />)}</View>;
}

/** Mascota: una vaca simple cuyos ojos cambian según el ánimo. */
export function Cow({ mood, size = 72 }: { mood: number | null; size?: number }) {
  const t = useTheme();
  const eye = size * 0.12;
  const happy = mood != null && mood >= 7, low = mood != null && mood <= 3;
  const eyeStyle: ViewStyle = happy
    ? { width: eye * 1.4, height: eye * 0.7, borderTopLeftRadius: eye, borderTopRightRadius: eye, borderWidth: 2.5, borderBottomWidth: 0, borderColor: t.bg }
    : low
      ? { width: eye * 1.3, height: 3, borderRadius: 2, backgroundColor: t.bg }
      : { width: eye, height: eye * 1.2, borderRadius: eye, backgroundColor: t.bg };
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: size * 0.18, backgroundColor: t.fg2, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', top: size * 0.08, right: size * 0.12, width: size * 0.32, height: size * 0.26, borderRadius: 4, backgroundColor: t.bg, opacity: 0.75 }} />
      <View style={{ flexDirection: 'row', gap: size * 0.28, marginTop: -size * 0.08 }}>
        <View style={eyeStyle} />
        <View style={eyeStyle} />
      </View>
      <View style={{ position: 'absolute', bottom: size * 0.1, width: size * 0.6, height: size * 0.26, borderRadius: size * 0.1, backgroundColor: t.bg, opacity: 0.85 }} />
    </View>
  );
}

export const s = StyleSheet.create({
  card: { borderRadius: 28, borderWidth: 1, padding: 20, gap: 12 },
  btn: { minHeight: 54, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, borderWidth: 1 },
  pill: { minHeight: 44, borderRadius: 999, paddingHorizontal: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '18%', flexGrow: 1, height: 54, borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'space-between' },
  chip: { minHeight: 34, borderRadius: 999, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 7, maxWidth: '100%' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
