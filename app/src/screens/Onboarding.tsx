import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Btn, Cow, H1, Mono, useTheme } from '../ui';
import { borrarTodo, savePerfil } from '../storage';

/** Bienvenida y onboarding mínimo: solo pide el nombre. */
export default function Onboarding({ onListo }: { onListo: () => void }) {
  const t = useTheme();
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');
  const nm = nombre.trim();

  if (paso === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'space-between', gap: 24 }}>
        <View style={{ gap: 22, paddingTop: 40 }}>
          <Cow mood={8} size={120} />
          <Text style={{ fontSize: 42, fontWeight: '600', color: t.fg, lineHeight: 46 }}>Registra cómo te sientes cada día.</Text>
          <Text style={{ fontSize: 17, color: t.muted }}>Descubre qué se relaciona con tu ánimo.</Text>
        </View>
        <Btn label="Comenzar" onPress={() => setPaso(1)} />
      </View>
    );
  }

  if (paso === 1) {
    return (
      <View style={{ flex: 1, justifyContent: 'space-between', gap: 24 }}>
        <View style={{ gap: 24 }}>
          <Mono style={{ color: t.muted }}>UN SOLO PASO</Mono>
          <View style={{ gap: 8 }}>
            <H1>¿Cómo te llamas?</H1>
            <Text style={{ fontSize: 15, color: t.muted }}>Así te saludaremos.</Text>
          </View>
          <TextInput autoFocus accessibilityLabel="Nombre" placeholder="Nombre" placeholderTextColor={t.muted} value={nombre} onChangeText={setNombre}
            autoComplete="given-name" returnKeyType="done" onSubmitEditing={() => nm && setPaso(2)}
            style={{ height: 56, borderRadius: 28, borderWidth: 1, borderColor: t.line, backgroundColor: t.chip, color: t.fg, paddingHorizontal: 20, fontSize: 18 }} />
        </View>
        <Btn label="Continuar" disabled={!nm} onPress={() => setPaso(2)} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'space-between', gap: 24 }}>
      <View style={{ gap: 24, paddingTop: 24 }}>
        <Cow mood={8} size={96} />
        <View style={{ gap: 8 }}>
          <H1>{`Todo listo, ${nm.split(' ')[0]}`}</H1>
          <Text style={{ fontSize: 15, color: t.muted, lineHeight: 21 }}>Eso es todo para empezar. Si quieres, completa tu fecha de nacimiento, sexo y ciudad en Ajustes.</Text>
        </View>
      </View>
      <Btn label="Hacer mi primer registro" onPress={async () => {
        await borrarTodo(); // parte de cero
        await savePerfil({ nombre: nm, tema: 'sistema', recordatorio: false, horaRecordatorio: '22:00' });
        onListo();
      }} />
    </View>
  );
}
