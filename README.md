# Moodtracker

App para el celular (iOS y Android) que sirve para registrar el ánimo cada día y descubrir qué se relaciona con él.

Este repositorio guarda el **prototipo de diseño** (iteración 1) y la **app en React Native** construida a partir de él.

## Usuario objetivo

Personas curiosas que miden cosas de su vida (sueño, pasos, hábitos) y quieren entenderse mejor. No es una app clínica.

## Funcionalidad principal

1. **Registro en un toque**: el ánimo, en una escala del 1 al 10, es lo único obligatorio. Las etiquetas rápidas son opcionales ("dormí bien", "dormí mal", "ejercicio", "cafeína", "alcohol", "vida social", "trabajo", "aire libre"). En "Más detalles" se pueden anotar la energía, el sueño, qué tan tranquilo o tenso estuvo el día (1 = muy tranquilo, 5 = muy tenso), las emociones, lo que influyó en el día, una nota y la intimidad. Todo eso se puede omitir.
2. **Patrones (el "ajá")**: con 7 días registrados, la app compara el ánimo promedio de los días que tienen una etiqueta con el de los días que no la tienen. Para eso necesita al menos 3 días con la etiqueta y 3 sin ella, y una diferencia de 1 punto o más. También usa la calidad del sueño y compara los fines de semana con el resto de la semana.
3. **Cierre del día**: desde las 19:00 aparece "Buenas noches." junto con la racha de días seguidos y los días que faltan para el primer patrón.

## Decisiones de producto

- **Modelo freemium**: registrar es gratis siempre. El primer patrón es gratis, y para ver todos los patrones y los informes hay que pagar.
- **Uso principal**: antes de dormir, con un solo recordatorio al día a la hora que cada persona elija. El modo oscuro lo elige cada usuario.
- **Tono**: amigable, confiable y neutral. Describe los datos sin juzgar ni dar consejos. Por ejemplo, dice "tu ánimo fue más bajo" y no "tuviste un mal día", o "los días con ejercicio, tu ánimo fue más alto" y no "deberías hacer ejercicio". Los patrones son relaciones, no causas.
- **Onboarding mínimo**: solo pide el nombre. La fecha de nacimiento, el sexo y la ciudad se completan cuando la persona quiera, en Ajustes.
- **Pendiente para después del MVP**: integración con Apple Salud y Google Fit para traer el sueño y los pasos.

## Prototipo en línea

La carpeta `docs/` tiene el prototipo exportado y navegable, con las cinco pantallas en modo oscuro y en modo claro. `index.html` abre la bienvenida.

Link (una vez activado GitHub Pages desde `main` → `/docs`): https://wagnerismo.github.io/Moodtracker/

## App en React Native (`app/`)

La app real está en la carpeta `app/`, hecha con React Native y Expo. Ver `app/README.md`. Su versión web queda en `docs/app/`, y con GitHub Pages activo se abre en https://wagnerismo.github.io/Moodtracker/app/

## Pantallas (`diseno/`)

| Archivo | Pantalla |
|---|---|
| `Main.dc.html` | 1 · Splash y onboarding |
| `Registro.dc.html` | 2 · Registrar el día |
| `Historial.dc.html` | 3 · Historial |
| `Insights.dc.html` | 4 · Análisis y patrones |
| `Ajustes.dc.html` | 5 · Ajustes |
| `*Claro.dc.html` | La misma pantalla en modo claro (importa la versión oscura con `tema="claro"`) |
| `canvas.json` | Distribución de las pantallas en el lienzo de diseño |

### Notas técnicas

- Los archivos `.dc.html` de `diseno/` son componentes del editor de diseño de Claude y cargan un `support.js` (el motor del editor) que no está en esa carpeta. Sirven como referencia exacta de la estructura, los textos, los estilos (las variables de color de `.t-oscuro` y `.t-claro`) y la lógica de cada pantalla.
- `docs/` sí incluye `support.js`, así que esas mismas pantallas funcionan en el navegador, también abriendo `docs/index.html` directo desde el disco. Ahí los archivos `*Claro.dc.html` son copias con el tema claro por defecto, en vez de importar la versión oscura.
- El navbar y los botones para continuar (Siguiente, Sin cambios) son fijos: quedan abajo desde el primer scroll, y los botones siempre encima del navbar.
- En el prototipo los datos se guardan en `localStorage`, con las claves `mt2.perfil` y `mt2.dia.AAAA-MM-DD`. Al terminar el onboarding se borran los registros anteriores, para que el prototipo parta desde cero.
- Tipografía: Geist y Geist Mono (Google Fonts). Los patrones se muestran como infografía: diferencia en puntos y barras con y sin la etiqueta.
