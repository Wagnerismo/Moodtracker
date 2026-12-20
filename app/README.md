# Moodtracker · app (React Native + Expo)

La app real, construida a partir del prototipo de `../diseno`. Un solo código para iPhone, Android y web.

## Qué incluye (MVP)

- **Onboarding**: bienvenida y solo el nombre.
- **Registrar**: el ánimo (1 a 10) se guarda con un toque. Después vienen 7 preguntas opcionales (energía, sueño, tensión, emociones, qué influyó, nota e intimidad), con "Omitir" y "Terminar". Si sales a mitad, retoma donde quedaste. Siempre muestra el día de hoy.
- **Tarjeta del día**: saludo según la hora, racha, días que faltan para el primer patrón, todas las respuestas como chips y "Editar registro".
- **Historial**: los últimos 7 días como tarjetas desplegables y, con "Ver mes", un calendario pintado según el ánimo.
- **Análisis**: los patrones como infografía (diferencia en puntos y barras con/sin), constancia, promedios y ánimo de la semana.
- **Ajustes**: perfil, apariencia (sistema, oscuro o claro), recordatorio y "Cerrar sesión", que borra los datos del dispositivo.

## Estructura

```
App.tsx                  navegación por pestañas y tema
src/theme.ts             colores oscuro y claro del prototipo
src/dates.ts             fechas y textos de días
src/storage.ts           datos (AsyncStorage). Para pasar a SQLite o a la nube, solo cambia este archivo
src/insights.ts          patrones, racha y chips (funciones puras)
src/ui.tsx               componentes compartidos (tarjetas, botones, escalas, chips, mascota)
src/screens/*.tsx        una pantalla por archivo
```

## Cómo correrla

```bash
npm install
npx expo start          # escanea el QR con Expo Go en tu celular
npx expo start --web    # en el navegador
npx tsc --noEmit        # revisar tipos
```

Para generar la app instalable sin computador con Xcode ni Android Studio, usa EAS (necesita una cuenta gratis de Expo):

```bash
npx eas-cli@latest build --profile preview --platform android
```

## Versión web (GitHub Pages)

`npm run export:web` genera la versión web en `../docs/app`. Una vez activado GitHub Pages, queda en https://wagnerismo.github.io/Moodtracker/app/

## Pendiente

- Notificaciones reales del recordatorio (`expo-notifications`).
- Integración con Apple Salud y Google Fit.
- Modelo freemium: el primer patrón gratis y los demás de pago.
- Respaldo en la nube.
