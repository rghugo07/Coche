/* =====================================================================
   PANTALLA DE PISTAS — todas las pistas con su mini polaroid
   Se usa de dos formas:
     · Como ventana (modal) desde el botón "🗝️ Mis pistas"
     · Como pantalla completa al conseguir las 5
   ===================================================================== */

(function () {
  const { el, polaroid, texto, confeti } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  /** Lista de pistas (desbloqueadas y bloqueadas) */
  function lista() {
    const conseguidas = CUMPLE.storage.get().pistas;
    return el('ol', { class: 'lista-pistas' }, cfg.juegos.map((juego, i) => {
      const ok = conseguidas.includes(i);
      return el('li', { class: 'lista-pistas__item' + (ok ? '' : ' bloqueada') }, [
        ok
          ? polaroid(cfg.fotos.pistas[i], '', { rot: i % 2 ? 3 : -3, class: 'polaroid--mini' })
          : el('div', { class: 'polaroid polaroid--mini polaroid--vacia', 'aria-hidden': 'true' }, el('span', {}, '?')),
        el('div', { class: 'lista-pistas__texto' }, [
          el('strong', {}, `Pista ${i + 1}`),
          el('p', {}, ok ? texto(juego.pista) : cfg.pistas.bloqueada),
        ]),
      ]);
    }));
  }

  /** Pantalla completa (tras la 5ª prueba) */
  function montar(cont) {
    const completas = CUMPLE.storage.get().pistas.length >= cfg.juegos.length;
    cont.append(
      el('h2', { class: 'titulo' }, cfg.pistas.titulo + (completas ? ' ✨' : '')),
      completas ? el('p', { class: 'texto-suave' }, '¡Las tienes todas! Léelas con calma…') : null,
      lista(),
      el('button', {
        type: 'button',
        class: 'btn btn--principal',
        onclick: () => CUMPLE.app.ir(completas ? 'llaves' : 'recuerdo'),
      }, completas ? 'Continuar 🔑' : 'Volver a las pruebas')
    );
    if (completas) setTimeout(() => confeti('suave'), 300);
  }

  /** Ventana flotante con las pistas */
  function abrirModal() {
    const cerrar = () => { fondo.classList.remove('visible'); setTimeout(() => fondo.remove(), 300); };
    const fondo = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': cfg.pistas.titulo,
      onclick: (e) => { if (e.target === fondo) cerrar(); } }, [
      el('div', { class: 'modal__caja' }, [
        el('button', { type: 'button', class: 'modal__cerrar', 'aria-label': 'Cerrar', onclick: cerrar }, '✕'),
        el('h2', { class: 'titulo' }, cfg.pistas.titulo),
        lista(),
      ]),
    ]);
    document.body.appendChild(fondo);
    requestAnimationFrame(() => fondo.classList.add('visible'));
  }

  CUMPLE.pantallas.pistas = { montar, abrirModal };
})();
