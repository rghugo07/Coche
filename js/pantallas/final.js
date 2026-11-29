/* =====================================================================
   PANTALLA FINAL — ¡Lo lograste!
   Mensaje con el sitio del regalo, tiempo total y collage con todas las fotos.
   ===================================================================== */

(function () {
  const { el, foto, texto, confeti, formatoTiempo, todasLasFotos } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(cont) {
    const s = CUMPLE.storage;
    if (!s.get().fin) s.set({ fin: Date.now() });
    const { inicio, fin } = s.get();
    const f = cfg.final;

    // (la música la arranca app.js al entrar en esta pantalla)

    const fotos = todasLasFotos();
    const collage = el('div', { class: 'collage-final' }, fotos.map((nombre, i) => {
      const celda = el('div', { class: 'collage-final__celda' + (i % 7 === 0 ? ' grande' : '') }, foto(nombre));
      celda.style.animationDelay = Math.min(i * 0.06, 1.5) + 's';
      return celda;
    }));

    cont.append(
      el('div', { class: 'final__cabecera' }, [
        el('div', { class: 'final__emoji', 'aria-hidden': 'true' }, '🚗🎁'),
        el('h1', { class: 'titulo-grande brillo' }, f.titulo),
        el('p', { class: 'final__mensaje' }, texto(f.mensaje)),
        // Botón para abrir la dirección del regalo en el mapa del móvil
        cfg.mostrarMapa && cfg.lugarRegalo ? el('a', {
          class: 'btn btn--secundario btn--mapa',
          href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cfg.lugarRegalo),
          target: '_blank',
          rel: 'noopener',
        }, '📍 Ver en el mapa') : null,
        inicio ? el('p', { class: 'final__tiempo' }, [
          '⏱️ Lo has conseguido en ',
          el('strong', {}, formatoTiempo(fin - inicio)),
        ]) : null,
      ]),
      el('h3', { class: 'subtitulo-seccion' }, 'Nosotros'),
      collage,
      el('button', { type: 'button', class: 'btn btn--secundario', onclick: () => CUMPLE.pantallas.pistas.abrirModal() }, 'Volver a ver las pistas'),
      el('button', { type: 'button', class: 'btn btn--principal', onclick: () => confeti('fiesta') }, 'Más confeti 🎉')
    );

    confeti('fiesta');
  }

  CUMPLE.pantallas.final = { montar };
})();
