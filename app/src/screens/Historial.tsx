import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Card, Chips, H1, Mono, useTheme } from '../ui';
import { Dia, loadTodos } from '../storage';
import { DIAS, MESES, addDays, cap, keyOf, shortLabel, today } from '../dates';
import { chipsDe } from '../insights';
import { withAlpha } from '../theme';

type Props = { onAbrir: (key: string) => void };

export default function Historial({ onAbrir }: Props) {
  const t = useTheme();
  const [todos, setTodos] = useState<Record<string, Dia>>({});
  const [vista, setVista] = useState<'semana' | 'mes'>('semana');
  const [abierto, setAbierto] = useState<string | null>(null);
  const [mes, setMes] = useState(0); // 0 = este mes, -1 = anterior…
  const [sel, setSel] = useState<string>(keyOf(today()));

  useEffect(() => { loadTodos().then(setTodos); }, []);

  const hoy = today();

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View style={{ gap: 4 }}>
          <Mono>{vista === 'semana' ? 'ÚLTIMOS 7 DÍAS' : 'POR MES'}</Mono>
          <H1>Historial</H1>
        </View>
        <Pressable accessibilityRole="button" onPress={() => setVista(vista === 'semana' ? 'mes' : 'semana')}
          style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: t.line, backgroundColor: t.chip, justifyContent: 'center' }}>
          <Text style={{ color: t.fg, fontWeight: '600' }}>{vista === 'semana' ? 'Ver mes' : 'Ver semana'}</Text>
        </Pressable>
      </View>

      {vista === 'semana'
        ? Array.from({ length: 7 }, (_, i) => {
            const fecha = addDays(hoy, -i), k = keyOf(fecha), d = todos[k];
            const titulo = i === 0 ? 'Hoy · ' + shortLabel(fecha) : i === 1 ? 'Ayer · ' + shortLabel(fecha) : cap(shortLabel(fecha));
            if (!d) {
              return (
                <View key={k} style={{ borderRadius: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: t.line, padding: 12, paddingLeft: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View><Text style={{ color: t.fg, fontSize: 16, fontWeight: '600' }}>{titulo}</Text><Text style={{ color: t.muted, fontSize: 13 }}>Sin registro</Text></View>
                  <Btn label="Registrar" onPress={() => onAbrir(k)} style={{ minHeight: 44 }} />
                </View>
              );
            }
            const open = abierto === k, chips = chipsDe(d, false);
            return (
              <View key={k} style={{ borderRadius: 24, backgroundColor: t.heroBg, padding: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setAbierto(open ? null : k)}
                    style={{ flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: t.heroFg, fontSize: 16, fontWeight: '600' }}>{titulo}</Text>
                      <Text style={{ color: t.heroFg, fontSize: 14 }}>Ánimo <Text style={{ fontWeight: '700' }}>{d.mood}/10</Text></Text>
                    </View>
                    <Text style={{ color: t.heroFg, fontSize: 18 }}>{open ? '⌃' : '⌄'}</Text>
                  </Pressable>
                  <Btn kind="hero" label="Editar" onPress={() => onAbrir(k)} style={{ minHeight: 44 }} />
                </View>
                {open ? (
                  <View style={{ padding: 10, paddingTop: 4 }}>
                    {chips.length ? <Chips chips={chips} hero /> : <Text style={{ color: t.heroFg }}>Solo registraste el ánimo este día.</Text>}
                  </View>
                ) : null}
              </View>
            );
          })
        : <Mes todos={todos} mes={mes} setMes={setMes} sel={sel} setSel={setSel} onAbrir={onAbrir} />}
    </View>
  );
}

function Mes({ todos, mes, setMes, sel, setSel, onAbrir }: { todos: Record<string, Dia>; mes: number; setMes: (n: number) => void; sel: string; setSel: (k: string) => void; onAbrir: (k: string) => void }) {
  const t = useTheme();
  const hoy = today();
  const base = new Date(hoy.getFullYear(), hoy.getMonth() + mes, 1);
  const nDias = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const lead = (base.getDay() + 6) % 7;
  const celdas: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: nDias }, (_, i) => new Date(base.getFullYear(), base.getMonth(), i + 1))];
  const registrados = celdas.filter((c) => c && todos[keyOf(c)]).length;
  const sd = todos[sel];
  const selFecha = new Date(Number(sel.slice(0, 4)), Number(sel.slice(5, 7)) - 1, Number(sel.slice(8)));

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Btn kind="secondary" label="‹" disabled={mes <= -11} onPress={() => setMes(mes - 1)} style={{ minHeight: 44, width: 44, paddingHorizontal: 0 }} />
        <Text accessibilityLiveRegion="polite" style={{ color: t.fg, fontSize: 20, fontWeight: '600' }}>{cap(MESES[base.getMonth()])} {base.getFullYear()}</Text>
        <Btn kind="secondary" label="›" disabled={mes >= 0} onPress={() => setMes(mes + 1)} style={{ minHeight: 44, width: 44, paddingHorizontal: 0 }} />
      </View>
      <Card style={{ paddingHorizontal: 6, gap: 8 }}>
        <View style={{ flexDirection: 'row' }}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((w, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', color: t.muted, fontSize: 12 }}>{w}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {celdas.map((c, i) => {
            if (!c) return <View key={i} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
            const k = keyOf(c), d = todos[k], futuro = c > hoy, esSel = sel === k, esHoy = k === keyOf(hoy);
            const alpha = d?.mood ? 0.22 + ((d.mood - 1) * 0.78) / 9 : 0;
            return (
              <View key={i} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 1.5 }}>
                <Pressable disabled={futuro} onPress={() => setSel(k)} accessibilityRole="button"
                  accessibilityLabel={`${DIAS[c.getDay()]} ${c.getDate()}${d ? `, ánimo ${d.mood} de 10` : futuro ? '' : ', sin registro'}`}
                  style={{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', opacity: futuro ? 0.3 : 1,
                    backgroundColor: d ? withAlpha(t.fg, alpha) : 'transparent',
                    borderWidth: esSel || esHoy ? 2 : 1, borderStyle: d || esSel || esHoy ? 'solid' : 'dashed',
                    borderColor: esSel ? t.fg : esHoy ? t.muted : d ? 'transparent' : t.line }}>
                  <Text style={{ color: d && (d.mood ?? 0) >= 6 ? t.bg : t.fg, fontWeight: '600', fontSize: 15 }}>{c.getDate()}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8 }}>
          <Text style={{ color: t.muted, fontSize: 12 }}>Ánimo bajo</Text>
          <View style={{ flex: 1, height: 8, borderRadius: 4, flexDirection: 'row', overflow: 'hidden' }}>
            {[0.22, 0.4, 0.6, 0.8, 1].map((a) => <View key={a} style={{ flex: 1, backgroundColor: withAlpha(t.fg, a) }} />)}
          </View>
          <Text style={{ color: t.muted, fontSize: 12 }}>Ánimo alto</Text>
        </View>
      </Card>
      <Text style={{ color: t.muted, fontSize: 14 }}>{registrados === 0 ? 'Sin días registrados este mes.' : `${registrados} ${registrados === 1 ? 'día registrado' : 'días registrados'} este mes.`}</Text>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: t.fg, fontSize: 18, fontWeight: '600' }}>{cap(shortLabel(selFecha))}</Text>
          {sd ? <Btn kind="secondary" label="Editar" onPress={() => onAbrir(sel)} style={{ minHeight: 44 }} /> : null}
        </View>
        {sd ? <Chips chips={chipsDe(sd)} /> : (
          <>
            <Text style={{ color: t.muted, fontSize: 15 }}>Sin registro este día.</Text>
            <Btn label="Registrar este día" onPress={() => onAbrir(sel)} />
          </>
        )}
      </Card>
    </View>
  );
}
