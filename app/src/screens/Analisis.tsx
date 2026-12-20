import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Card, H1, Mono, useTheme } from '../ui';
import { Dia, loadTodos } from '../storage';
import { MESES, addDays, cap, keyOf, today } from '../dates';
import { DIAS_PARA_PATRONES, Patron, fmt, patrones, racha } from '../insights';
import { withAlpha } from '../theme';

/** Un patrón como mini infografía: etiqueta, diferencia, barras con/sin y la frase. */
function PatronView({ p, ejemplo }: { p: Patron; ejemplo?: boolean }) {
  const t = useTheme();
  const barra = (label: string, v: number, fuerte: boolean) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Text style={{ width: 34, color: t.muted, fontSize: 13 }}>{label}</Text>
      <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: t.track, overflow: 'hidden' }}>
        <View style={{ width: `${Math.round(v * 10)}%`, height: '100%', borderRadius: 5, backgroundColor: fuerte ? t.fg : withAlpha(t.fg, 0.4) }} />
      </View>
      <Text style={{ width: 48, textAlign: 'right', color: t.fg, fontSize: 14, fontWeight: '700' }}>{fmt(v)}/10</Text>
    </View>
  );
  return (
    <View accessible accessibilityLabel={(ejemplo ? 'Ejemplo: ' : '') + p.frase}
      style={ejemplo ? { gap: 10, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: t.line, padding: 14 } : { gap: 10, paddingTop: 14, borderTopWidth: 1, borderTopColor: t.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View style={{ gap: 4 }}>
          <Mono style={{ fontSize: 12 }}>{p.etiqueta.toUpperCase()}</Mono>
          <Text style={{ color: t.muted, fontSize: 14 }}>{p.diferencia > 0 ? 'Ánimo más alto' : 'Ánimo más bajo'}</Text>
        </View>
        <Text style={{ color: t.fg }}><Text style={{ fontSize: 40, fontWeight: '700' }}>{(p.diferencia > 0 ? '+' : '−') + fmt(Math.abs(p.diferencia))}</Text><Text style={{ fontSize: 13, color: t.muted, fontWeight: '600' }}> pts</Text></Text>
      </View>
      {barra('Con', p.promedioCon, true)}
      {barra('Sin', p.promedioSin, false)}
      <Text style={{ color: t.muted, fontSize: 12 }}>{ejemplo ? 'Ánimo promedio de los días con y sin ejercicio' : `${p.diasCon} días con · ${p.diasSin} días sin`}</Text>
      <Text style={{ color: t.fg2, fontSize: 15, lineHeight: 21, fontWeight: '500' }}>{p.frase}</Text>
    </View>
  );
}

const EJEMPLO: Patron = { etiqueta: 'ejercicio', diferencia: 2, promedioCon: 7, promedioSin: 5, diasCon: 0, diasSin: 0, frase: 'Los días que haces ejercicio, tu ánimo fue 2 puntos más alto.' };

export default function Analisis() {
  const t = useTheme();
  const [todos, setTodos] = useState<Record<string, Dia>>({});
  useEffect(() => { loadTodos().then(setTodos); }, []);

  const hoy = today();
  const n = Object.keys(todos).length;
  const pats = patrones(todos);
  const faltan = Math.max(0, DIAS_PARA_PATRONES - n);
  const ult30 = Array.from({ length: 30 }, (_, i) => todos[keyOf(addDays(hoy, -i))]).filter(Boolean) as Dia[];
  const prom = (k: 'mood' | 'energy' | 'sleep') => {
    const v = ult30.map((d) => d[k]).filter((x): x is number => typeof x === 'number');
    return v.length ? fmt(v.reduce((a, b) => a + b, 0) / v.length) : '—';
  };
  const lunes = addDays(hoy, -((hoy.getDay() + 6) % 7));
  const semana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((l, i) => ({ l, v: todos[keyOf(addDays(lunes, i))]?.mood ?? 0 }));

  return (
    <View style={{ gap: 16 }}>
      <H1>Análisis</H1>

      <Card style={{ gap: 14 }}>
        <Mono>TUS PATRONES</Mono>
        {pats.length ? (
          <>
            {pats.map((p) => <PatronView key={p.etiqueta} p={p} />)}
            <Text style={{ color: t.muted, fontSize: 13 }}>Son relaciones en tus datos, no causas. Tú decides qué significan.</Text>
          </>
        ) : (
          <>
            <Text style={{ color: t.fg, fontSize: 22, fontWeight: '700' }}>{faltan > 0 ? `Tu primer patrón aparece a los ${DIAS_PARA_PATRONES} días.` : 'Aún no hay un patrón claro.'}</Text>
            <Text style={{ color: t.fg, fontSize: 15, lineHeight: 21 }}>
              {faltan > 0 ? `${faltan === 1 ? 'Falta 1 día' : `Faltan ${faltan} días`} de registro. Si marcas qué influyó en tu día, aquí verás cómo se relaciona con tu ánimo.` : 'Todavía no hay diferencias claras. Cada etiqueta necesita al menos 3 días con ella y 3 sin ella.'}
            </Text>
            <View accessibilityLabel={`${n} de ${DIAS_PARA_PATRONES} días`} style={{ height: 8, borderRadius: 4, backgroundColor: t.track, overflow: 'hidden' }}>
              <View style={{ width: `${Math.min(100, (n / DIAS_PARA_PATRONES) * 100)}%`, height: '100%', backgroundColor: t.fg }} />
            </View>
            <Mono style={{ fontSize: 12, color: t.muted }}>ASÍ SE VERÁ</Mono>
            <PatronView p={EJEMPLO} ejemplo />
          </>
        )}
      </Card>

      <Card style={{ gap: 6 }}>
        <Mono>CONSTANCIA</Mono>
        <Text style={{ color: t.fg }}><Text style={{ fontSize: 52, fontWeight: '700' }}>{ult30.length}</Text><Text style={{ fontSize: 16, fontWeight: '600' }}> de los últimos 30 días</Text></Text>
        <Text style={{ color: t.fg2, fontSize: 14 }}>{racha(todos)} seguidos</Text>
      </Card>

      <Card>
        <Text style={{ color: t.fg, fontSize: 17, fontWeight: '600' }}>Últimos 30 días</Text>
        {(['mood', 'energy', 'sleep'] as const).map((k) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: t.fg, fontSize: 15 }}>{k === 'mood' ? 'Ánimo promedio' : k === 'energy' ? 'Energía promedio' : 'Sueño promedio'}</Text>
            <Text style={{ color: t.fg, fontSize: 18, fontWeight: '700' }}>{prom(k)}</Text>
          </View>
        ))}
      </Card>

      <Card style={{ gap: 14 }}>
        <Text style={{ color: t.fg, fontSize: 17, fontWeight: '600' }}>Ánimo esta semana</Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', height: 120 }}>
          {semana.map((d) => (
            <View key={d.l} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6, height: '100%' }}>
              <View style={{ width: '100%', height: d.v ? d.v * 9 : 4, borderRadius: 10, backgroundColor: d.v ? t.fg : t.line }} />
              <Text style={{ color: t.muted, fontSize: 12 }}>{d.l}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={{ color: t.fg, fontSize: 18, fontWeight: '600' }}>Resumen de {MESES[hoy.getMonth()]}</Text>
        <Text style={{ color: t.muted, fontSize: 14 }}>{n >= DIAS_PARA_PATRONES ? 'Próximamente.' : `Disponible con ${DIAS_PARA_PATRONES} días registrados.`}</Text>
      </Card>
    </View>
  );
}
