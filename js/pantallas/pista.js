/* =====================================================================
   PANTALLA "PISTA DESBLOQUEADA" — tras superar cada juego
   La pista aparece junto a una foto distinta en polaroid.
   ===================================================================== */

(function () {
  const { el, polaroid, texto } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(cont, params) {
    const estado = CUMPLE.storage.get();
    // Si se recarga aquí, mostramos la última pista conseguida
    const i = params.indice !== undefined ? params.indice : Math.max(0, estado.juegoActual - 1);
    const juego = cfg.juegos[i];
    const esUltima = estado.pistas.length >= cfg.juegos.length;

    cont.append(
      el('p', { class: 'etiqueta' }, `Pista ${i + 1} de ${cfg.juegos.length} desbloqueada`),
      el('div', { class: 'pista-revelada' }, [
        polaroid(cfg.fotos.pistas[i], '', { rot: i % 2 ? -3 : 3, class: 'polaroid--pista', eager: true }),
        el('div', { class: 'nota-papel' }, [
          el('span', { class: 'nota-papel__icono', 'aria-hidden': 'true' }, '🗝️'),
          el('p', { class: 'nota-papel__texto' }, texto(juego.pista)),
        ]),
      ]),
      el('div', { class: 'botones' }, esUltima
        ? [el('button', { type: 'button', class: 'btn btn--principal', onclick: () => CUMPLE.app.ir('pistas') }, 'Ver todas mis pistas ✨')]
        : [
          el('button', { type: 'button', class: 'btn btn--principal', onclick: () => CUMPLE.app.ir('recuerdo', { indice: i + 1 }) }, 'Siguiente prueba →'),
          el('button', { type: 'button', class: 'btn btn--secundario', onclick: () => CUMPLE.pantallas.pistas.abrirModal() }, 'Ver mis pistas'),
        ])
    );
  }

  CUMPLE.pantallas.pista = { montar };
})();
