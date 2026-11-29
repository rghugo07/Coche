/* =====================================================================
   PANTALLA FINAL — ¡Lo lograste!
   Collage con todas las fotos + vídeo/foto tuya + tiempo total.
   ===================================================================== */

(function () {
  const { el, foto, texto, confeti, musica, formatoTiempo, todasLasFotos } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  /**
   * Hueco para tu vídeo felicitándola.
   * Orden: vídeo → si no existe, tu foto → si tampoco, un recuadro placeholder.
   */
  function huecoVideo() {
    const f = cfg.final;
    const hueco = el('div', { class: 'video-hueco' });

    const ponerPlaceholder = () => {
      hueco.innerHTML = '';
      hueco.appendChild(el('div', { class: 'video-hueco__vacio' }, [
        el('span', { 'aria-hidden': 'true' }, '🎥'),
        el('p', {}, '[Aquí irá mi vídeo o foto felicitándote]'),
      ]));
    };

    const ponerFoto = () => {
      hueco.innerHTML = '';
      const img = el('img', { src: f.fotoTuya, alt: 'Felicitación', loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', ponerPlaceholder);
      hueco.appendChild(img);
    };

    if (f.video) {
      const video = el('video', { src: f.video, controls: true, playsinline: true, preload: 'metadata' });
      video.addEventListener('error', ponerFoto);
      hueco.appendChild(video);
    } else {
      ponerFoto();
    }
    return hueco;
  }

  function montar(cont) {
    const s = CUMPLE.storage;
    if (!s.get().fin) s.set({ fin: Date.now() });
    const { inicio, fin } = s.get();
    const f = cfg.final;

    musica.iniciar();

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
      el('h3', { class: 'subtitulo-seccion' }, 'Un mensaje para ti'),
      huecoVideo(),
      el('p', { class: 'dedicatoria' }, texto(f.dedicatoria)),
      el('p', { class: 'firma' }, '— ' + texto(cfg.tuNombre) + ' ❤️'),
      el('h3', { class: 'subtitulo-seccion' }, 'Nosotros'),
      collage,
      el('button', { type: 'button', class: 'btn btn--secundario', onclick: () => CUMPLE.pantallas.pistas.abrirModal() }, 'Volver a ver las pistas'),
      el('button', { type: 'button', class: 'btn btn--principal', onclick: () => confeti('fiesta') }, 'Más confeti 🎉')
    );

    confeti('fiesta');
  }

  CUMPLE.pantallas.final = { montar };
})();
