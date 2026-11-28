/* =====================================================================
   PANTALLA "RECUERDO" — antes de cada juego
   Foto pequeña tipo recuerdo con un texto cariñoso + reglas del juego.
   ===================================================================== */

(function () {
  const { el, polaroid, texto, precargar } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(cont, params) {
    // Si venimos de "Atrás" llega el índice; si no, el juego en curso
    const i = params.indice !== undefined ? params.indice : CUMPLE.storage.get().juegoActual;
    const juego = cfg.juegos[i];
    if (!juego) return CUMPLE.app.ir('pistas');

    cont.append(
      el('p', { class: 'etiqueta' }, `Prueba ${i + 1} de ${cfg.juegos.length}`),
      el('div', { class: 'recuerdo' }, [
        polaroid(cfg.fotos.recuerdos[i], juego.recuerdoTexto, { rot: i % 2 ? 4 : -4, class: 'polaroid--recuerdo', eager: true }),
        el('span', { class: 'recuerdo__cinta', 'aria-hidden': 'true' }),
      ]),
      el('h2', { class: 'titulo' }, juego.titulo),
      el('p', { class: 'texto-suave' }, texto(juego.instrucciones)),
      el('button', { type: 'button', class: 'btn btn--principal', onclick: () => CUMPLE.app.ir('juego', { indice: i }) }, '¡Empezar! ✨')
    );

    // Precarga de las fotos que usa el juego
    const f = cfg.fotos;
    const porJuego = {
      memory: f.memory,
      diferencias: [f.diferenciasOriginal, f.diferenciasEditada],
      puzzle: [f.puzzle],
    };
    precargar([...(porJuego[juego.id] || []), f.pistas[i]]);
  }

  CUMPLE.pantallas.recuerdo = { montar };
})();
