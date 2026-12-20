import React, { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Btn, Card, Chips, Cow, H1, Hero, Mono, Pill, Scale, useTheme } from '../ui';
import { Dia, diaVacio, loadDia, loadPaso, loadTodos, saveDia, savePaso } from '../storage';
import { fromKey, greeting, isNight, keyOf, longLabel, today } from '../dates';
import { DIAS_PARA_PATRONES, chipsDe, racha } from '../insights';

const EMOCIONES = ['entusiasmo', 'ansiedad', 'calma', 'tristeza', 'alegría', 'irritabilidad', 'gratitud', 'soledad', 'motivación', 'miedo', 'satisfacción', 'aburrimiento', 'esperanza', 'frustración', 'cariño', 'culpa', 'orgullo', 'agobio'];
const INFLUENCIAS = ['dormí bien', 'dormí mal', 'ejercicio', 'alimentación', 'alcohol', 'cafeína', 'medicamentos', 'enfermedad o dolor', 'siesta', 'día de descanso', 'trabajo', 'estudio', 'pantallas', 'dinero', 'pareja', 'tiempo en familia', 'vida social', 'conflicto o discusión', 'aire libre', 'viaje o paseo', 'meditación', 'pasatiempos'];
const TOTAL = 7;

type Props = {
  dayKey: string; // AAAA-MM-DD
  editar?: boolean; // abierto desde el historial para editar
  onVolver?: () => void; // vuelve al historial cuando es un día pasado
  onCambio?: () => void;
};

export default function Registro({ dayKey, editar, onVolver, onCambio }: Props) {
  const t = useTheme();
  const esHoy = dayKey === keyOf(today());
  const [d, setD] = useState<Dia>(diaVacio());
  const [p, setP] = useState(-1); // -1 cargando, 0 ánimo, 1-7 preguntas, 8 listo
  const [stats, setStats] = useState({ racha: 0, dias: 0 });

  useEffect(() => {
    let vivo = true;
    (async () => {
      const guardado = await loadDia(dayKey);
      const paso = await loadPaso(dayKey);
      if (!vivo) return;
      setD(guardado ?? diaVacio());
      setP(!guardado ? 0 : editar ? 0 : paso >= 1 && paso <= TOTAL ? paso : 8);
    })();
    return () => { vivo = false; };
  }, [dayKey, editar]);

  useEffect(() => {
    if (p !== 8) return;
    loadTodos().then((todos) => setStats({ racha: racha(todos), dias: Object.keys(todos).length }));
  }, [p]);

  /** Guarda cada respuesta al tiro, para no perder nada si la persona se va. */
  const cambiar = (u: Partial<Dia>) => {
    const nuevo = { ...d, ...u };
    setD(nuevo);
    if (typeof nuevo.mood === 'number') saveDia(dayKey, nuevo);
  };
  const ir = (n: number) => {
    setP(n);
    savePaso(dayKey, n);
    if (n === 8) onCambio?.();
  };
  const toggle = (list: string[], v: string, max: number) =>
    list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list;

  if (p < 0) return null;

  const respondida: Record<number, boolean> = {
    1: d.energy != null, 2: d.noSleep || d.sleepNd || d.sleep != null, 3: d.calm != null || d.calmNd,
    4: d.emo.length > 0 || d.emoNd, 5: d.tags.length > 0 || d.tagNd, 6: !!d.note.trim(), 7: d.intimidad != null,
  };

  if (p === 8) {
    const faltan = Math.max(0, DIAS_PARA_PATRONES - stats.dias);
    return (
      <View style={{ gap: 14 }}>
        <Hero style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Mono style={{ color: t.heroFg }}>{esHoy ? 'REGISTRO DE HOY' : 'REGISTRO · ' + longLabel(fromKey(dayKey)).toUpperCase()}</Mono>
            <Cow mood={d.mood} size={64} />
          </View>
          <View style={{ gap: 4 }}>
            <Text style={{ fontSize: 30, fontWeight: '700', color: t.heroFg }}>{esHoy && isNight() ? 'Buenas noches.' : 'Día registrado'}</Text>
            {esHoy && stats.racha > 0 ? <Text style={{ fontSize: 16, color: t.heroFg }}>Llevas {stats.racha} {stats.racha === 1 ? 'día seguido' : 'días seguidos'}.</Text> : null}
            <Text style={{ fontSize: 15, color: t.heroFg }}>{longLabel(fromKey(dayKey))}</Text>
            <Text style={{ fontSize: 15, fontWeight: '600', color: t.heroFg, paddingTop: 6 }}>
              {faltan === 0 ? 'Ya puedes ver tus patrones en Análisis.' : (faltan === 1 ? 'Falta 1 día' : `Faltan ${faltan} días`) + ' de registro para descubrir tu primer patrón.'}
            </Text>
          </View>
          <Chips chips={chipsDe(d)} hero />
          <Btn kind="hero" label="Editar registro" onPress={() => ir(0)} />
        </Hero>
        {!esHoy && onVolver ? <Btn kind="secondary" label="Volver al historial" onPress={onVolver} /> : null}
      </View>
    );
  }

  const pregunta = (titulo: string, contenido: React.ReactNode, nota?: string) => (
    <View style={{ gap: 18 }}>
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '600', color: t.fg }}>{titulo}</Text>
        {nota ? <Text style={{ fontSize: 14, color: t.muted }}>{nota}</Text> : null}
      </View>
      {contenido}
    </View>
  );
  const hoy = esHoy ? 'hoy' : 'ese día';

  return (
    <View style={{ gap: 22 }}>
      {p >= 1 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={() => ir(p - 1)} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: t.fg, fontSize: 18 }}>‹</Text>
          </Pressable>
          <Text style={{ fontFamily: 'monospace', fontSize: 12, letterSpacing: 1, color: t.muted }}>PREGUNTA {p} DE {TOTAL} · OPCIONAL</Text>
          <Pressable accessibilityRole="button" onPress={() => ir(8)} style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: t.line, justifyContent: 'center' }}>
            <Text style={{ color: t.fg, fontWeight: '600' }}>Terminar</Text>
          </Pressable>
        </View>
      ) : null}

      {p === 0 && (
        <View style={{ gap: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
            <Cow mood={d.mood} />
            <H1>{esHoy ? greeting() : longLabel(fromKey(dayKey)) + '.'}</H1>
          </View>
          <Text style={{ fontSize: 22, fontWeight: '600', color: t.fg }}>{esHoy ? '¿Cómo te sientes hoy?' : '¿Cómo te sentiste?'}</Text>
          <Scale n={10} value={d.mood} low="1 = muy bajo" high="10 = muy alto" onPick={(v) => { cambiar({ mood: v }); saveDia(dayKey, { ...d, mood: v }); ir(1); }} />
          <Text style={{ fontSize: 14, color: t.fg2 }}>Tu ánimo se guarda al tocarlo. Después vienen {TOTAL} preguntas opcionales.</Text>
          {editar && d.mood != null ? <Btn kind="secondary" label="Sin cambios" onPress={() => ir(8)} /> : null}
        </View>
      )}

      {p === 1 && pregunta(`¿Cuál es tu nivel de energía ${hoy}?`,
        <Scale n={10} value={d.energy} low="1 = sin energía" high="10 = máxima energía" onPick={(v) => { cambiar({ energy: v }); ir(2); }} />)}

      {p === 2 && pregunta(`¿Cómo dormiste ${esHoy ? 'anoche' : 'la noche anterior'}?`,
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Pill label="No dormí" on={d.noSleep} onPress={() => cambiar({ noSleep: !d.noSleep, sleepNd: false, sleep: null })} />
            <Pill label="Prefiero no decir" on={d.sleepNd} onPress={() => cambiar({ sleepNd: !d.sleepNd, noSleep: false, sleep: null })} />
          </View>
          {!d.noSleep && !d.sleepNd ? (
            <>
              <Scale n={5} value={d.sleep} low="1 = nada reparador" high="5 = muy reparador" onPick={(v) => cambiar({ sleep: v })} />
              <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: t.fg, fontSize: 16 }}>Horas dormidas</Text>
                <TextInput accessibilityLabel="Horas dormidas" keyboardType="decimal-pad" value={d.hours != null ? String(d.hours) : ''} placeholder="8" placeholderTextColor={t.muted}
                  onChangeText={(x) => { const n = parseFloat(x.replace(',', '.')); cambiar({ hours: isNaN(n) ? null : Math.min(24, n) }); }}
                  style={{ width: 88, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.line, color: t.fg, textAlign: 'center', fontSize: 18, fontWeight: '600' }} />
              </Card>
            </>
          ) : null}
        </View>)}

      {p === 3 && pregunta(`¿Qué tan tranquilo o tenso estuvo ${esHoy ? 'tu día' : 'ese día'}?`,
        <View style={{ gap: 14 }}>
          <Scale n={5} value={d.calm} low="1 = muy tranquilo" high="5 = muy tenso" onPick={(v) => cambiar({ calm: v, calmNd: false })} />
          <View style={{ flexDirection: 'row' }}><Pill label="Prefiero no decir" on={d.calmNd} onPress={() => cambiar({ calmNd: !d.calmNd, calm: null })} /></View>
        </View>)}

      {p === 4 && pregunta(`¿Qué emociones sentiste ${hoy}?`,
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {EMOCIONES.map((e) => <Pill key={e} label={e} on={d.emo.includes(e)} onPress={() => cambiar({ emo: toggle(d.emo, e, 3), emoNd: false })} />)}
          <Pill label="Prefiero no decir" on={d.emoNd} onPress={() => cambiar({ emoNd: !d.emoNd, emo: [] })} />
        </View>, `Hasta 3 · ${d.emo.length}/3`)}

      {p === 5 && pregunta(`¿Qué influyó en ${esHoy ? 'tu día' : 'ese día'}?`,
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {INFLUENCIAS.map((e) => <Pill small key={e} label={e} on={d.tags.includes(e)} onPress={() => {
            const otra = e === 'dormí bien' ? 'dormí mal' : e === 'dormí mal' ? 'dormí bien' : null;
            cambiar({ tags: toggle(d.tags.filter((x) => x !== otra), e, 5), tagNd: false });
          }} />)}
          <Pill small label="Prefiero no decir" on={d.tagNd} onPress={() => cambiar({ tagNd: !d.tagNd, tags: [] })} />
        </View>, `Hasta 5 · ${d.tags.length}/5`)}

      {p === 6 && pregunta('¿Quieres agregar una nota?',
        <TextInput accessibilityLabel="Nota" multiline value={d.note} onChangeText={(x) => cambiar({ note: x })} placeholder="Escribe aquí…" placeholderTextColor={t.muted}
          style={{ minHeight: 160, borderRadius: 28, borderWidth: 1, borderColor: t.cardBorder, backgroundColor: t.card, padding: 20, color: t.fg, fontSize: 16, textAlignVertical: 'top' }} />, 'Opcional.')}

      {p === 7 && pregunta('Intimidad',
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(['Sí', 'No', 'Prefiero no decir'] as const).map((o) => <Pill key={o} label={o} on={d.intimidad === o} onPress={() => cambiar({ intimidad: d.intimidad === o ? null : o })} />)}
        </View>)}

      {p >= 1 ? (
        <Btn kind={respondida[p] || p === TOTAL ? 'primary' : 'secondary'} label={p === TOTAL ? 'Guardar' : respondida[p] ? 'Siguiente' : 'Omitir'} onPress={() => ir(p === TOTAL ? 8 : p + 1)} />
      ) : null}
    </View>
  );
}
