# 🎁 Cumpleaños sorpresa

Web app sorpresa para un cumpleaños: caja fuerte con PIN, 5 pruebas con fotos vuestras, pistas para encontrar las llaves del coche y una pantalla final con vídeo, collage y confeti.

- HTML + CSS + JavaScript **sin build**: se sube tal cual a Vercel o Netlify.
- Pensada para el **móvil** (se abre escaneando un QR).
- **Sin backend**: el progreso se guarda en `localStorage`. Si cierra el navegador, sigue donde lo dejó.
- Dependencias: solo [canvas-confetti](https://github.com/catdad/canvas-confetti) (CDN) y Google Fonts.

---

## 📁 Estructura

```
COCHE/
├── index.html              ← página única
├── styles.css              ← todos los estilos (mobile-first)
├── app.js                  ← arranque + navegación entre pantallas
├── js/
│   ├── config.js           ← ⭐ TEXTOS, PIN, PISTAS, PREGUNTAS, FOTOS (edita aquí)
│   ├── storage.js          ← progreso en localStorage
│   ├── utils.js            ← fotos, polaroids, confeti, música, helpers
│   ├── pantallas/
│   │   ├── acceso.js       ← 1. caja fuerte con PIN
│   │   ├── felicitacion.js ← 2. ¡Feliz cumpleaños! + collage
│   │   ├── recuerdo.js     ← foto "recuerdo" antes de cada juego
│   │   ├── juego.js        ← marco común de los juegos + botón "dame una pista"
│   │   ├── pista.js        ← pista desbloqueada (con polaroid)
│   │   ├── pistas.js       ← lista de todas las pistas (pantalla + ventana)
│   │   ├── llaves.js       ← 4. dónde están las llaves
│   │   └── final.js        ← 5. ¡Lo lograste! + vídeo + collage + tiempo
│   └── juegos/
│       ├── memory.js       ← Juego 1: Memory con fotos
│       ├── trivia.js       ← Juego 2: Preguntas sobre ella
│       ├── comecocos.js    ← Juego 3: Come-cocos
│       ├── diferencias.js  ← Juego 4: Buscar 5 diferencias
│       └── puzzle.js       ← Juego 5: Puzzle deslizante 3x3
└── assets/
    ├── fotos/              ← 📸 tus fotos (ver abajo)
    ├── musica/             ← cancion.mp3 (opcional)
    └── video/              ← felicitacion.mp4 (opcional)
```

---

## 🧪 Probarlo en local

Opción rápida: doble clic en `index.html` (funciona casi todo).

Recomendado (igual que en producción), desde la carpeta del proyecto:

```bash
npx serve .
```

o, sin Node:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:3000` (serve) o `http://localhost:8080` (python).

**Para probarlo en tu móvil** (misma wifi): abre `http://IP-DE-TU-ORDENADOR:8080`. La IP la ves con:

```bash
ipconfig getifaddr en0
```

### Botones Atrás e Inicio
Abajo a la izquierda hay dos botones (no se ven en la caja fuerte):
- **← Atrás**: vuelve a la pantalla anterior, sin borrar nada. Si vuelve a un juego ya superado, puede jugarlo otra vez y no pierde el avance.
- **🏠 Inicio**: abre una ventana con dos opciones:
  - *Ir a la portada*: va a la pantalla de "¡Feliz cumpleaños!" sin borrar nada.
  - *Empezar de cero*: borra pistas y tiempo y vuelve a la caja fuerte.

### Atajos para probar

| URL | Qué hace |
|---|---|
| `?reset` | Borra el progreso y empieza de cero |
| `?debug` | Añade un botón **⏭ Saltar** en cada juego |
| `?calibrar` | En el juego de diferencias, te dice las coordenadas de cada toque |
| `?debug&calibrar` | Las dos cosas a la vez |

> ⚠️ **Antes de dársela**: abre la web final una vez con `?reset` en TU móvil… y no en el suyo 😉. El progreso se guarda por navegador, así que en su móvil empezará limpia.

---

## 🚀 Desplegar

### Netlify (lo más fácil, sin cuenta de GitHub)
1. Entra en <https://app.netlify.com/drop>.
2. Arrastra la carpeta `COCHE` entera.
3. Te da una URL tipo `https://nombre-raro.netlify.app`. Puedes cambiar el nombre en *Site settings → Change site name*.

### Vercel
1. Instala la CLI una vez: `npm i -g vercel`
2. Dentro de la carpeta: `vercel` (te pregunta un par de cosas: acepta todo) y luego `vercel --prod`.
3. O sube la carpeta a un repo de GitHub e impórtalo en <https://vercel.com/new> (Framework: **Other**, sin build command).

### El QR
Con la URL final, genera el QR en cualquier generador (o en Chrome: menú ⋮ → *Compartir* → *Crear código QR*). Imprímelo y escóndelo donde quieras 🎀

> La web tiene `noindex` para que no salga en buscadores.

---

## 📸 Cómo cambiar las fotos

Todas van en **`assets/fotos/`**. Sustituye cada archivo por una foto vuestra **con el mismo nombre exacto**:

| Archivo | Dónde sale |
|---|---|
| `foto1.jpg` | Fondo + polaroid de la caja fuerte (pantalla de acceso) |
| `foto2.jpg` … `foto5.jpg` | Collage de la felicitación (4 fotos) |
| `foto6.jpg` … `foto10.jpg` | Foto "recuerdo" antes de cada juego (1 por juego, en orden) |
| `foto11.jpg` … `foto15.jpg` | Polaroid junto a cada pista (1 por pista, en orden) |
| `memory1.jpg` … `memory6.jpg` | Las 6 parejas del Memory (6 fotos distintas) |
| `diferencias-original.jpg` | Foto original del juego de diferencias |
| `diferencias-editada.jpg` | La misma foto con 5 cambios hechos por ti |
| `puzzle.jpg` | Puzzle deslizante — **tiene que ser cuadrada** (ej. 800×800) |
| `foto16.jpg` … `foto25.jpg` | Solo en el collage final (lista `fotos.extra` en `config.js`) |
| `yo-felicitandote.jpg` | *(opcional)* Tu foto en la pantalla final si no pones vídeo |

La pantalla final muestra un **collage con todas** las fotos anteriores automáticamente.

**Si te faltan fotos**: no pasa nada, se ve un placeholder bonito. También puedes repetir nombres en `js/config.js → fotos`.

### Recomendaciones de formato
- **Formato `.webp`** (pesa ~30 % menos que JPG). Si las usas, cambia la extensión en `js/config.js → fotos` (ej. `'foto1.webp'`).
- **Máximo 800 px de ancho** y calidad ~80 %. Con 25 fotos así, la web pesa ~2-3 MB: carga rápido con datos móviles.
- Las fotos de las polaroids y del Memory se recortan **cuadradas** (centradas). Mejor si la cara está en el centro.
- Todas las imágenes usan `loading="lazy"` y se precargan justo antes de cada juego.
- Para convertir rápido en Mac: [Squoosh](https://squoosh.app) (web, arrastra y suelta) o en terminal:

```bash
for f in *.jpg; do sips -Z 800 "$f"; done
```

### Juego de diferencias: cómo hacerlo
1. Elige una foto y guárdala como `diferencias-original.jpg`.
2. Haz una copia y edítala (con cualquier app: quita un objeto, cambia un color, añade un sticker…) → `diferencias-editada.jpg`. **5 cambios**.
3. Abre la web con `?debug&calibrar`, salta hasta el juego 4 y **toca el centro de cada diferencia**. Abajo aparece el código listo para copiar:
   ```js
   { x: 18, y: 22, r: 9 },
   ```
4. Pégalo en `js/config.js → diferencias`. `x`/`y` son % de la foto, `r` es el radio en % del ancho (9 va bien; súbelo si la diferencia es grande).

---

## 🎬 Vídeo o foto tuya (pantalla final)
- Vídeo: `assets/video/felicitacion.mp4` (MP4 H.264, vertical, < 30 MB idealmente).
- Si no hay vídeo, se usa `assets/fotos/yo-felicitandote.jpg`.
- Si no hay ninguno, se ve un recuadro "[Aquí irá mi vídeo…]".
- Rutas configurables en `js/config.js → final`.

## 🎵 Música
- Pon tu canción en `assets/musica/cancion.mp3`.
- Si no hay archivo, suena una **cajita de música** generada por el navegador (no hace falta nada).
- Arranca al acertar el PIN (los móviles exigen un toque para sonar). Botón 🔊 abajo a la derecha para silenciar.

---

## ✏️ Cómo cambiar textos, PIN y pistas

**Todo está en `js/config.js`.** Los textos entre `[CORCHETES]` son placeholders que debes cambiar.

### Datos clave (arriba del todo)
```js
nombre: 'MARIA',
edad: 26,
tuNombre: '[TU NOMBRE]',
lugarRegalo: '[LUGAR DEL REGALO]',
sitioLlaves: '[SITIO DE LAS LLAVES]',
```
Estos valores se pueden usar en cualquier texto como `{nombre}`, `{edad}`, `{lugarRegalo}` o `{sitioLlaves}`.

### Cambiar el PIN
```js
acceso: {
  pin: '0112',   // ← 4 dígitos
  pista: 'El código es una fecha que te hace más mayor año tras año',
  pistaExtra: 'Formato DDMM. Dos dígitos, dos dígitos.',
  intentosParaPistaExtra: 3,
  mensajesError: [ ... ],   // mensajes graciosos al fallar
}
```

### Cambiar las pistas
Cada juego en `juegos: [...]` tiene su `pista` (en el orden en que se juegan):
```js
{ id: 'memory', ..., pista: 'Lo que te lleva lejos descansa cerca de donde guardas tus secretos.' },
```
También puedes cambiar ahí el `titulo`, las `instrucciones` y el `recuerdoTexto` (el texto de la foto antes del juego).

### Preguntas del trivia (Juego 2)
```js
trivia: [
  {
    pregunta: '¿Dónde fue nuestra primera cita?',
    opciones: ['En el cine', 'En la playa', 'En un bar', 'En casa de Laura'],
    correcta: 0,   // índice de la buena: 0 = primera, 1 = segunda…
  },
  ...
]
```

### Otros ajustes
- `fallosParaAyuda: 2` → fallos tras los que aparece **💡 Dame una pista**.
- `comecocos` → vidas, velocidades y a los cuántos segundos se duermen los fantasmas.
- `final.dedicatoria` → tu mensaje en la pantalla final.

### Qué hace "Dame una pista" en cada juego
| Juego | Cuenta como fallo | Ayuda |
|---|---|---|
| Memory | cada pareja fallada | enseña todas las cartas 2 s |
| Trivia | cada respuesta mala | elimina 2 opciones incorrectas |
| Come-cocos | perder las 3 vidas | fantasmas a cámara lenta |
| Diferencias | tocar donde no hay nada | hace parpadear una diferencia |
| Puzzle | cada 30 movimientos | enseña la foto y numera las piezas |

---

## 🔄 Flujo

1. **Caja fuerte** (PIN) → confeti + música
2. **¡Feliz cumpleaños!** (collage) → "¿Aceptas el reto?"
3. Para cada uno de los 5 juegos: **foto recuerdo → juego → pista desbloqueada**
4. **Todas las pistas** → **Las llaves** → "Ya las tengo"
5. **Final**: mensaje, vídeo, collage, confeti y tiempo total

El tiempo cuenta desde que acierta el PIN hasta que pulsa "Ya las tengo".
