/* =====================================================================
   PANTALLA DE LAS LLAVES
   ---------------------------------------------------------------------
   1) Con las 5 pistas, le pide que vaya a buscarlas (sin decir dónde).
   2) Al pulsar "¡Ya las tengo!" se confirma el sitio exacto y se para
      el cronómetro. Luego pasa a la pantalla final.
   ===================================================================== */

(function () {
  const { el, texto, confeti } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(cont) {
    const l = cfg.llaves;

    const icono = el('div', { class: 'llaves__icono', 'aria-hidden': 'true' }, '🔑');
    const titulo = el('h2', { class: 'titulo-grande' }, l.titulo);
    const nota = el('div', { class: 'nota-papel nota-papel--grande' }, [
      el('p', { class: 'nota-papel__texto' }, texto(l.mensaje)),
    ]);
    const boton = el('button', { type: 'button', class: 'btn btn--principal btn--pulso', onclick: confirmar }, l.boton);

    cont.append(icono, titulo, nota, boton);
    setTimeout(() => confeti('suave'), 300);

    /** Tras pulsar "Ya las tengo": confirmamos el sitio */
    function confirmar() {
      const s = CUMPLE.storage;
      if (!s.get().fin) s.set({ fin: Date.now() });

      icono.textContent = '✅';
      titulo.textContent = '¡Bien hecho!';
      nota.replaceChildren(el('p', { class: 'nota-papel__texto' }, texto(l.confirmacion)));
      nota.style.animation = 'none';
      void nota.offsetWidth; // reinicia la animación de la nota
      nota.style.animation = '';
      boton.replaceWith(el('button', {
        type: 'button',
        class: 'btn btn--principal btn--pulso',
        onclick: () => CUMPLE.app.ir('final'),
      }, l.botonFinal));
      confeti('explosion');
    }
  }

  CUMPLE.pantallas.llaves = { montar };
})();
