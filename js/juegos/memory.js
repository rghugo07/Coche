/* =====================================================================
   JUEGO 1 — MEMORY con fotos nuestras (6 parejas = 12 cartas)
   Fotos: assets/fotos/memory1.jpg … memory6.jpg
   Ayuda: enseña todas las cartas 2 segundos.
   ===================================================================== */

(function () {
  const { el, foto, barajar, vibrar, esperar } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(area, api) {
    const fotos = cfg.fotos.memory.slice(0, 6);
    const cartas = barajar([...fotos, ...fotos].map((nombre, i) => ({ nombre, id: i })));

    let primera = null;
    let bloqueado = false;
    let parejas = 0;
    let intentos = 0;
    let vivo = true;

    const contador = el('p', { class: 'memory__contador' }, 'Parejas: 0/6 · Intentos: 0');

    const tablero = el('div', { class: 'memory' }, cartas.map((c) => {
      const carta = el('button', { type: 'button', class: 'carta', 'aria-label': 'Carta boca abajo' }, [
        el('div', { class: 'carta__interior' }, [
          el('div', { class: 'carta__cara carta__dorso' }, el('span', {}, '♥')),
          el('div', { class: 'carta__cara carta__frente' }, foto(c.nombre, { eager: true })),
        ]),
      ]);
      carta.dataset.nombre = c.nombre;
      carta.addEventListener('click', () => girar(carta));
      return carta;
    }));

    area.append(contador, tablero);

    async function girar(carta) {
      if (bloqueado || carta.classList.contains('girada') || carta.classList.contains('hecha')) return;
      vibrar(8);
      carta.classList.add('girada');
      carta.setAttribute('aria-label', 'Carta boca arriba');

      if (!primera) { primera = carta; return; }

      intentos++;
      const segunda = carta;
      if (primera.dataset.nombre === segunda.dataset.nombre) {
        // ¡Pareja!
        primera.classList.add('hecha');
        segunda.classList.add('hecha');
        parejas++;
        primera = null;
        actualizar();
        if (parejas === fotos.length) {
          await esperar(600);
          if (vivo) api.completar();
        }
      } else {
        // No es pareja: se vuelven a girar
        bloqueado = true;
        api.fallo();
        await esperar(900);
        if (!vivo) return;
        [primera, segunda].forEach((c) => { c.classList.remove('girada'); c.setAttribute('aria-label', 'Carta boca abajo'); });
        primera = null;
        bloqueado = false;
        actualizar();
      }
    }

    function actualizar() {
      contador.textContent = `Parejas: ${parejas}/${fotos.length} · Intentos: ${intentos}`;
    }

    // Ayuda: enseña todas las cartas durante 2 segundos
    api.alPedirAyuda(async () => {
      if (bloqueado) return;
      bloqueado = true;
      const tapadas = [...tablero.children].filter((c) => !c.classList.contains('girada'));
      tapadas.forEach((c) => c.classList.add('girada'));
      await esperar(2000);
      if (!vivo) return;
      tapadas.forEach((c) => c.classList.remove('girada'));
      bloqueado = false;
    });

    return () => { vivo = false; };
  }

  CUMPLE.juegos.memory = { montar };
})();
