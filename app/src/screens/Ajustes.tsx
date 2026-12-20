import React, { useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Btn, Card, H1, Pill, useTheme } from '../ui';
import { Perfil, borrarTodo, savePerfil } from '../storage';

type Props = { perfil: Perfil; onPerfil: (p: Perfil) => void; onSalir: () => void };

export default function Ajustes({ perfil, onPerfil, onSalir }: Props) {
  const t = useTheme();
  const [p, setP] = useState(perfil);
  const [confirmar, setConfirmar] = useState(false);
  const cambiar = (u: Partial<Perfil>) => {
    const nuevo = { ...p, ...u };
    setP(nuevo);
    savePerfil(nuevo);
    onPerfil(nuevo);
  };
  const campo = (label: string, key: 'nombre' | 'nacimiento' | 'sexo' | 'ciudad', placeholder: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 6 }}>
      <Text style={{ color: t.muted, fontSize: 14 }}>{label}</Text>
      <TextInput accessibilityLabel={label} value={(p[key] as string) ?? ''} placeholder={placeholder} placeholderTextColor={t.muted}
        onChangeText={(x) => cambiar({ [key]: x || null } as Partial<Perfil>)}
        style={{ flex: 1, textAlign: 'right', color: t.fg, fontSize: 15, fontWeight: '600', minHeight: 44 }} />
    </View>
  );

  return (
    <View style={{ gap: 16 }}>
      <H1>Ajustes</H1>

      <Card style={{ gap: 0 }}>
        <Text style={{ color: t.fg, fontSize: 17, fontWeight: '600', paddingBottom: 6 }}>Perfil</Text>
        {campo('Nombre', 'nombre', 'Tu nombre')}
        {campo('Nacimiento', 'nacimiento', 'Sin completar (AAAA-MM-DD)')}
        {campo('Sexo', 'sexo', 'Sin completar')}
        {campo('Ciudad', 'ciudad', 'Sin completar')}
      </Card>

      <Card>
        <Text style={{ color: t.fg, fontSize: 17, fontWeight: '600' }}>Apariencia</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['sistema', 'oscuro', 'claro'] as const).map((x) => (
            <Pill key={x} label={x === 'sistema' ? 'Sistema' : x === 'oscuro' ? 'Oscuro' : 'Claro'} on={(p.tema ?? 'sistema') === x} onPress={() => cambiar({ tema: x })} />
          ))}
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: t.fg, fontSize: 16, fontWeight: '600' }}>Recordatorio</Text>
            <Text style={{ color: t.muted, fontSize: 13, lineHeight: 18 }}>Un solo aviso al día, a la hora que elijas, y solo si aún no registras.</Text>
          </View>
          <Switch accessibilityLabel="Recordatorio" value={!!p.recordatorio} onValueChange={(v) => cambiar({ recordatorio: v })} />
        </View>
        {p.recordatorio ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: t.fg, fontSize: 15 }}>Hora del aviso</Text>
            <TextInput accessibilityLabel="Hora del aviso" value={p.horaRecordatorio ?? '22:00'} onChangeText={(x) => cambiar({ horaRecordatorio: x })}
              style={{ width: 96, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.line, color: t.fg, textAlign: 'center', fontSize: 16, fontWeight: '600' }} />
          </View>
        ) : null}
        <Text style={{ color: t.muted, fontSize: 12 }}>Las notificaciones reales llegan en la siguiente versión (expo-notifications).</Text>
      </Card>

      {confirmar ? (
        <Card>
          <Text style={{ color: t.fg, fontSize: 15, lineHeight: 21 }}>Esto borra tu perfil y todos tus registros de este dispositivo. No se puede deshacer.</Text>
          <Btn label="Borrar y salir" onPress={async () => { await borrarTodo(); onSalir(); }} />
          <Btn kind="secondary" label="Cancelar" onPress={() => setConfirmar(false)} />
        </Card>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setConfirmar(true)} style={{ alignSelf: 'flex-end', minHeight: 44, paddingHorizontal: 20, borderRadius: 999, borderWidth: 1, borderColor: t.line, justifyContent: 'center' }}>
          <Text style={{ color: t.fg, fontWeight: '600' }}>Cerrar sesión</Text>
        </Pressable>
      )}
    </View>
  );
}
