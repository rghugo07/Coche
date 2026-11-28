/* =====================================================================
   PANTALLA "JUEGO" — marco común para los 5 juegos
   ---------------------------------------------------------------------
   Pinta el título, el área del juego y el botón "Dame una pista"
   (aparece tras X fallos). Cada juego recibe una pequeña API:
     api.completar()       → la prueba está superada
     api.fallo()           → suma un fallo (para mostrar la ayuda)
     api.alPedirAyuda(fn)  → qué hace el juego cuando pide pista
   ===================================================================== */

(function () {
  const { el, confeti, aviso, modoDebug } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(cont, params) {
    const storage = CUMPLE.storage;
    // Si venimos de "Atrás" llega el índice; si no, el juego en curso
    const i = params.indice !== undefined ? params.indice : storage.get().juegoActual;
    const juego = cfg.juegos[i];
    const modulo = juego && CUMPLE.juegos[juego.id];
    if (!modulo) return CUMPLE.app.ir('pistas');

    let fallos = 0;
    let terminado = false;
    let funcionAyuda = null;

    const btnAyuda = el('button', { type: 'button', class: 'btn btn--ayuda', hidden: true, onclick: pedirAyuda }, '💡 Dame una pista');
    const area = el('div', { class: 'juego__area juego--' + juego.id });

    cont.append(
      el('h2', { class: 'titulo titulo--juego' }, juego.titulo),
      area,
      el('div', { class: 'juego__pie' }, [
        btnAyuda,
        modoDebug ? el('button', { type: 'button', class: 'btn btn--debug', onclick: () => api.completar() }, '⏭ Saltar (debug)') : null,
      ])
    );

    function pedirAyuda() {
      if (funcionAyuda) funcionAyuda();
    }

    const api = {
      completar() {
        if (terminado) return;
        terminado = true;
        const pistas = storage.get().pistas.slice();
        if (!pistas.includes(i)) pistas.push(i);
        // Max: si repite un juego anterior no perdemos el avance
        storage.set({ pistas, juegoActual: Math.max(storage.get().juegoActual, i + 1) });
        CUMPLE.app.actualizarBarra('juego');
        confeti('explosion');
        aviso('¡Prueba superada! 🎉', 'exito');
        setTimeout(() => CUMPLE.app.ir('pista', { indice: i, nueva: true }), 1300);
      },
      fallo() {
        fallos++;
        if (fallos >= cfg.fallosParaAyuda && funcionAyuda) btnAyuda.hidden = false;
      },
      alPedirAyuda(fn) { funcionAyuda = fn; },
      /** Por si el juego quiere ocultar el botón tras usarlo */
      ocultarAyuda() { btnAyuda.hidden = true; },
    };

    const limpiarJuego = modulo.montar(area, api);
    return () => { if (typeof limpiarJuego === 'function') limpiarJuego(); };
  }

  CUMPLE.pantallas.juego = { montar };
})();
