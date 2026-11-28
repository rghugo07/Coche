/* =====================================================================
   PANTALLA 2 — FELICITACIÓN (collage + aceptar el reto)
   ===================================================================== */

(function () {
  const { el, polaroid, texto, confeti, precargar } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(cont) {
    const f = cfg.felicitacion;
    const total = cfg.juegos.length;
    const hechas = CUMPLE.storage.get().pistas.length;

    // Collage: polaroids que entran volando una detrás de otra
    const giros = [-8, 6, -3, 9];
    const collage = el('div', { class: 'collage collage--entrada' },
      cfg.fotos.felicitacion.slice(0, 4).map((nombre, i) => {
        const p = polaroid(nombre, '', { rot: giros[i % giros.length], eager: true });
        p.style.animationDelay = 0.25 + i * 0.22 + 's';
        return p;
      })
    );

    cont.append(
      el('div', { class: 'globos', 'aria-hidden': 'true' }, ['🎈', '🎉', '🎈', '✨', '🎈'].map((g, i) =>
        el('span', { style: { animationDelay: i * 0.7 + 's', left: 8 + i * 20 + '%' } }, g))),
      el('h1', { class: 'titulo-grande brillo' }, texto(f.titulo)),
      el('p', { class: 'subtitulo' }, texto(f.subtitulo)),
      collage,
      el('div', { class: 'progreso progreso--grande' }, [
        el('div', { class: 'progreso__pista' }, el('div', { class: 'progreso__relleno', style: { width: (hechas / total) * 100 + '%' } })),
        el('span', { class: 'progreso__texto' }, `${hechas}/${total}`),
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn--principal btn--reto',
        onclick: () => CUMPLE.app.ir(hechas >= total ? 'llaves' : 'recuerdo'),
      }, [
        el('small', {}, texto(f.retoTexto)),
        el('strong', {}, (hechas > 0 ? 'Continuar el reto' : texto(f.retoBoton)) + ' 💪'),
      ])
    );

    setTimeout(() => confeti('suave'), 400);
    // Precargamos las fotos de la primera prueba
    precargar([cfg.fotos.recuerdos[0], ...cfg.fotos.memory]);
  }

  CUMPLE.pantallas.felicitacion = { montar };
})();
