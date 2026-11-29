/* =====================================================================
   CONFIG.JS — ¡Todo lo que vas a querer editar está aquí!
   ---------------------------------------------------------------------
   · Textos, nombre, PIN, pistas, preguntas del trivia, fotos, etc.
   · Los textos entre [CORCHETES] son placeholders: cámbialos.
   · Puedes usar {nombre}, {edad}, {lugarRegalo} y {sitioLlaves}
     dentro de cualquier texto y se sustituyen solos.
   ===================================================================== */

window.CUMPLE = window.CUMPLE || {};

CUMPLE.config = {
  /* ---------------------------------------------------------------
     DATOS BÁSICOS
     --------------------------------------------------------------- */
  nombre: 'MARIA',
  edad: 26,
  tuNombre: '[TU NOMBRE]',                 // firma de la pantalla final
  lugarRegalo: 'Paseo de Pisones 31, Burgos', // dónde está aparcado el coche
  mostrarMapa: true,                         // botón "Ver en el mapa" en la pantalla final
  sitioLlaves: 'el mueble de la entrada',  // dónde están las llaves (solo se dice al final)

  /* ---------------------------------------------------------------
     PANTALLA DE ACCESO (caja fuerte)
     --------------------------------------------------------------- */
  acceso: {
    pin: '0112',                           // ← cambia aquí el PIN (4 dígitos)
    titulo: 'Caja fuerte',
    subtitulo: 'Alguien te ha dejado algo aquí dentro…',
    pista: 'El código es una fecha que te hace más mayor año tras año',
    pistaExtra: 'Formato DDMM. Dos dígitos, dos dígitos.',
    intentosParaPistaExtra: 3,
    mensajesError: [
      'Uy, casi. Piensa en un día que se repite cada año…',
      'Nop. Pero me encanta tu confianza 😌',
      'Frío, frío… ¿qué día soplas velas?',
      'La caja fuerte se ríe de ti (con cariño) 🤭',
    ],
  },

  /* ---------------------------------------------------------------
     PANTALLA DE FELICITACIÓN
     --------------------------------------------------------------- */
  felicitacion: {
    titulo: '¡FELIZ CUMPLEAÑOS, {nombre}!',
    subtitulo: '🎂 {edad} años y los que nos quedan…',
    retoTexto: 'Pero no todo es tan fácil. Tienes 5 pruebas por delante.',
    retoBoton: '¿Aceptas el reto?',
  },

  /* ---------------------------------------------------------------
     FOTOS
     Ruta base + nombres. Si cambias a .webp, cambia la extensión aquí.
     Si te faltan fotos, puedes repetir nombres sin problema.
     --------------------------------------------------------------- */
  fotos: {
    base: 'assets/fotos/',
    acceso: 'foto1.jpg',
    felicitacion: ['foto2.jpg', 'foto3.jpg', 'foto4.jpg', 'foto5.jpg'],
    // Una foto "recuerdo" antes de cada juego (5)
    recuerdos: ['foto6.jpg', 'foto7.jpg', 'foto8.jpg', 'foto9.jpg', 'foto10.jpg'],
    // Una foto distinta junto a cada pista (5)
    pistas: ['foto11.jpg', 'foto12.jpg', 'foto13.jpg', 'foto14.jpg', 'foto15.jpg'],
    memory: ['memory1.jpg', 'memory2.jpg', 'memory3.jpg', 'memory4.jpg', 'memory5.jpg', 'memory6.jpg'],
    diferenciasOriginal: 'diferencias-original.jpg',
    diferenciasEditada: 'diferencias-editada.jpg',
    puzzle: 'puzzle.jpg',                  // debe ser CUADRADA (ej. 800x800)
    // Fotos que solo salen en el collage de la pantalla final
    extra: ['foto16.jpg', 'foto17.jpg', 'foto18.jpg', 'foto19.jpg', 'foto20.jpg',
            'foto21.jpg', 'foto22.jpg', 'foto23.jpg', 'foto24.jpg', 'foto25.jpg'],
  },

  /* ---------------------------------------------------------------
     MÚSICA
     Si existe assets/musica/cancion.mp3 se usa. Si no, suena una
     cajita de música generada por el navegador (no hace falta nada).
     --------------------------------------------------------------- */
  musica: {
    archivo: 'assets/musica/cancion.mp3',
    volumen: 0.45,
  },

  /* ---------------------------------------------------------------
     JUEGOS (orden = orden en el que se juegan)
     Cada uno tiene: textos del "recuerdo" previo y la pista que desbloquea.
     --------------------------------------------------------------- */
  juegos: [
    {
      id: 'memory',
      titulo: 'Prueba 1 · Memory',
      instrucciones: 'Encuentra las 6 parejas de fotos. Tu memoria contra la mía 😏',
      recuerdoTexto: '¿Te acuerdas de este día?',
      pista: 'Lo que buscas no está a la vista. Está cerca de donde guardas lo que te llevas cada día.',
    },
    {
      id: 'trivia',
      titulo: 'Prueba 2 · Trivia de comida y viajes',
      instrucciones: '5 preguntas de nutrición, comida y viajes. Esto es lo tuyo 😏 Si fallas, lo vuelves a intentar.',
      recuerdoTexto: 'Este día me di cuenta de que lo sabía todo de ti…',
      pista: 'No está en ningún bolsillo. Piensa en un rincón donde el metal descansa tranquilo.',
    },
    {
      id: 'comecocos',
      titulo: 'Prueba 3 · Come-cocos',
      instrucciones: 'Cómete todos los puntitos y esquiva a los 2 fantasmas. Desliza el dedo o usa las flechas.',
      recuerdoTexto: 'Aquí ya te comías el mundo 🌍',
      pista: 'No hace falta que recorras toda la casa. Lo que buscas está nada más entrar.',
    },
    {
      id: 'diferencias',
      titulo: 'Prueba 4 · Busca las diferencias',
      instrucciones: 'Hay 5 diferencias entre las dos fotos. Toca donde las veas.',
      recuerdoTexto: '¿A que este día no lo olvidas?',
      pista: 'Está a la altura de tus ojos cuando te agachas al llegar, en ese mueble que usas todos los días sin mirar.',
    },
    {
      id: 'puzzle',
      titulo: 'Prueba 5 · Puzzle deslizante',
      instrucciones: 'Toca las piezas junto al hueco para moverlas y recompón nuestra foto.',
      recuerdoTexto: 'La última… y la más bonita ❤️',
      pista: 'Ya casi. Es lo primero que ves al entrar y lo último que tocas al salir. Ahí están.',
    },
  ],

  /* Nº de fallos tras los que aparece el botón "Dame una pista" */
  fallosParaAyuda: 2,

  /* ---------------------------------------------------------------
     JUEGO 2 — TRIVIA (rellena tus preguntas)
     correcta = índice de la opción buena (0, 1, 2 o 3)
     --------------------------------------------------------------- */
  trivia: [
    {
      pregunta: '¿Cuál de estos alimentos NO contiene gluten de forma natural?',
      opciones: ['Avena', 'Arroz', 'Centeno', 'Cebada'],
      correcta: 1,
    },
    {
      pregunta: 'Vamos con nutrición. ¿Cuál de estos alimentos tiene mayor cantidad de vitamina C por cada 100 gramos?',
      opciones: ['Kiwi', 'Pimiento rojo', 'Naranja', 'Fresa'],
      correcta: 1,
    },
    {
      pregunta: 'Estás en India y te sirven un plato llamado Dal. ¿Cuál es su ingrediente principal?',
      opciones: ['Garbanzos', 'Lentejas', 'Arroz', 'Berenjena'],
      correcta: 1,
    },
    {
      pregunta: 'En México te ofrecen un auténtico guacamole. ¿Qué ingrediente es imprescindible en su elaboración tradicional?',
      opciones: ['Aguacate', 'Calabacín', 'Pepino', 'Mango'],
      correcta: 0,
    },
    {
      pregunta: 'Pregunta de cultura europea. ¿En qué ciudad se encuentra el famoso Parlamento situado a orillas del Danubio?',
      opciones: ['Praga', 'Viena', 'Budapest', 'Bratislava'],
      correcta: 2,
    },
  ],
  triviaMensajesError: [
    '¿Seguro? Piénsalo otra vez 🤔',
    'Mmm… no. ¡Pero vas bien!',
    'Esa respuesta me ha dolido un poquito 💔😂',
  ],

  /* ---------------------------------------------------------------
     JUEGO 4 — DIFERENCIAS
     Posición de cada diferencia en % de la foto (x: izquierda→derecha,
     y: arriba→abajo) y radio en % del ancho.
     TRUCO: abre la web con ?calibrar al final de la URL, ve al juego 4
     y toca la foto: te dirá las coordenadas exactas de cada toque.
     --------------------------------------------------------------- */
  diferencias: [
    { x: 34, y: 58, r: 8 },   // intermitente naranja → azul
    { x: 74, y: 30, r: 8 },   // la farola desaparece
    { x: 30, y: 95, r: 8 },   // el vaso del suelo desaparece
    { x: 10, y: 68, r: 9 },   // matrícula al revés
    { x: 55, y: 54, r: 8 },   // corazón en la furgoneta
  ],

  /* ---------------------------------------------------------------
     JUEGO 3 — COME-COCOS
     --------------------------------------------------------------- */
  comecocos: {
    vidas: 3,
    velocidadJugadora: 5.2,    // casillas por segundo
    velocidadFantasmas: 3.9,
    velocidadFantasmasFacil: 2.4,
    segundosHastaQueSeDuermen: 150, // a los 2:30 los fantasmas se van a dormir
  },

  /* ---------------------------------------------------------------
     PANTALLAS DE PISTAS, LLAVES Y FINAL
     --------------------------------------------------------------- */
  pistas: {
    titulo: 'Tus pistas',
    bloqueada: 'Pista bloqueada 🔒',
  },
  llaves: {
    titulo: '¡Tienes las 5 pistas!',
    // Antes de pulsar el botón NO se dice el sitio: tiene que encontrarlas ella
    mensaje: 'Júntalas, piensa… y ve a buscar las llaves del coche. Cuando las tengas en la mano, pulsa el botón.',
    boton: '¡Ya las tengo! 🔑',
    // Tras pulsar "Ya las tengo" se confirma el sitio exacto
    confirmacion: 'Las llaves están en {sitioLlaves}.',
    botonFinal: 'Ir a por mi regalo 🎁',
  },
  final: {
    titulo: '¡Lo lograste!',
    mensaje: 'Tu regalo te espera en {lugarRegalo}. Ve a por él 🚗🎁',
    dedicatoria: '[ESCRIBE AQUÍ UNA DEDICATORIA BONITA. Feliz cumpleaños, mi vida. Te quiero muchísimo.]',
    // Vídeo tuyo felicitándola (opcional). Si no existe, se usa la foto.
    video: 'assets/video/felicitacion.mp4',
    fotoTuya: 'assets/fotos/yo-felicitandote.jpg',
  },
};
