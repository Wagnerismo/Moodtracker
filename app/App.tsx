import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeCtx } from './src/ui';
import { claro, oscuro } from './src/theme';
import { Perfil, loadPerfil } from './src/storage';
import { keyOf, today } from './src/dates';
import Onboarding from './src/screens/Onboarding';
import Registro from './src/screens/Registro';
import Historial from './src/screens/Historial';
import Analisis from './src/screens/Analisis';
import Ajustes from './src/screens/Ajustes';

type Tab = 'registrar' | 'historial' | 'analisis' | 'ajustes';
const TABS: { id: Tab; label: string }[] = [
  { id: 'registrar', label: 'Registrar' },
  { id: 'historial', label: 'Historial' },
  { id: 'analisis', label: 'Análisis' },
  { id: 'ajustes', label: 'Ajustes' },
];

export default function App() {
  const sistema = useColorScheme();
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>('registrar');
  // Día abierto desde el historial; null = Registrar siempre muestra hoy.
  const [editando, setEditando] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => { loadPerfil().then(setPerfil); }, []);

  const tema = perfil?.tema ?? 'sistema';
  const t = tema === 'claro' ? claro : tema === 'oscuro' ? oscuro : sistema === 'light' ? claro : oscuro;
  const ctx = useMemo(() => ({ t, toggle: () => {} }), [t]);

  const irA = (x: Tab) => { setEditando(null); setTab(x); setVersion((v) => v + 1); };

  if (perfil === undefined) return <View style={{ flex: 1, backgroundColor: t.bg }} />;

  return (
    <ThemeCtx.Provider value={ctx}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
          <StatusBar style={t.dark ? 'light' : 'dark'} />
          {!perfil ? (
            <View style={{ flex: 1, padding: 24 }}>
              <Onboarding onListo={() => loadPerfil().then((p) => { setPerfil(p); irA('registrar'); })} />
            </View>
          ) : (
            <>
              <ScrollView key={tab + version + (editando ?? '')} contentContainerStyle={{ padding: 24, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
                {tab === 'registrar' && (
                  <Registro dayKey={editando ?? keyOf(today())} editar={!!editando}
                    onVolver={editando ? () => irA('historial') : undefined} onCambio={() => {}} />
                )}
                {tab === 'historial' && <Historial onAbrir={(k) => { setEditando(k); setTab('registrar'); }} />}
                {tab === 'analisis' && <Analisis />}
                {tab === 'ajustes' && <Ajustes perfil={perfil} onPerfil={setPerfil} onSalir={() => { setPerfil(null); }} />}
              </ScrollView>
              <View accessibilityRole="tablist" style={{ position: 'absolute', bottom: 28, alignSelf: 'center', flexDirection: 'row', gap: 4, padding: 6, borderRadius: 999, backgroundColor: t.dark ? 'rgba(36,36,38,0.95)' : 'rgba(255,255,255,0.95)', borderWidth: 1, borderColor: t.cardBorder }}>
                {TABS.map((x) => {
                  const on = tab === x.id;
                  return (
                    <Pressable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => irA(x.id)}
                      style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center', backgroundColor: on ? t.fg : 'transparent' }}>
                      <Text style={{ color: on ? t.bg : t.fg2, fontWeight: '600', fontSize: 14 }}>{x.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </ThemeCtx.Provider>
  );
}
