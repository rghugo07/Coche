/* =====================================================================
   JUEGO 5 — PUZZLE DESLIZANTE 3x3 con una foto nuestra
   ---------------------------------------------------------------------
   Foto: assets/fotos/puzzle.jpg (CUADRADA, ej. 800x800)
   Se baraja con movimientos válidos → siempre tiene solución.
   Cada 30 movimientos cuenta como "fallo" para mostrar la ayuda.
   Ayuda: muestra la foto completa unos segundos y numera las piezas.
   ===================================================================== */

(function () {
  const { el, rutaFoto, placeholderSVG, vibrar, aviso } = CUMPLE.utils;
  const cfg = CUMPLE.config;
  const N = 3;
  const VACIO = N * N - 1;
  const MOVS_POR_FALLO = 30;

  function montar(area, api) {
    let vivo = true;
    let terminado = false;
    let movimientos = 0;
    // tablero[posición] = pieza (VACIO = hueco)
    let tablero = [...Array(N * N).keys()];
    let urlFoto = rutaFoto(cfg.fotos.puzzle);

    const contador = el('p', { class: 'puzzle__contador' }, 'Movimientos: 0');
    const rejilla = el('div', { class: 'puzzle' });
    const referencia = el('div', { class: 'puzzle__referencia' });
    const miniatura = el('div', { class: 'puzzle__miniatura', title: 'Así debe quedar' });

    area.append(
      el('div', { class: 'puzzle__cabecera' }, [contador, el('div', { class: 'puzzle__mini-wrap' }, [el('small', {}, 'Objetivo'), miniatura])]),
      el('div', { class: 'puzzle__marco' }, [rejilla, referencia])
    );

    // Comprobamos que la foto existe; si no, usamos un placeholder
    const prueba = new Image();
    prueba.onload = iniciar;
    prueba.onerror = () => { urlFoto = placeholderSVG('puzzle.jpg'); iniciar(); };
    prueba.src = urlFoto;

    function iniciar() {
      if (!vivo) return;
      const fondo = `url("${urlFoto}")`;
      miniatura.style.backgroundImage = fondo;
      referencia.style.backgroundImage = fondo;

      // Creamos las 8 piezas
      for (let p = 0; p < VACIO; p++) {
        const fila = Math.floor(p / N), col = p % N;
        const pieza = el('button', {
          type: 'button',
          class: 'pieza',
          'data-pieza': p,
          'aria-label': 'Pieza ' + (p + 1),
          style: {
            backgroundImage: fondo,
            backgroundPosition: `${col * 50}% ${fila * 50}%`,
          },
        }, el('span', { class: 'pieza__num' }, String(p + 1)));
        pieza.addEventListener('click', () => mover(p));
        rejilla.appendChild(pieza);
      }
      barajar();
      pintar();
    }

    /** Baraja haciendo movimientos válidos aleatorios desde la solución */
    function barajar() {
      let anterior = -1;
      for (let i = 0; i < 80 || resuelto(); i++) {
        const hueco = tablero.indexOf(VACIO);
        const opciones = vecinos(hueco).filter((v) => v !== anterior);
        const elegido = opciones[Math.floor(Math.random() * opciones.length)];
        [tablero[hueco], tablero[elegido]] = [tablero[elegido], tablero[hueco]];
        anterior = hueco;
      }
    }

    function vecinos(pos) {
      const f = Math.floor(pos / N), c = pos % N, r = [];
      if (f > 0) r.push(pos - N);
      if (f < N - 1) r.push(pos + N);
      if (c > 0) r.push(pos - 1);
      if (c < N - 1) r.push(pos + 1);
      return r;
    }

    const resuelto = () => tablero.every((p, i) => p === i);

    function pintar() {
      tablero.forEach((p, pos) => {
        if (p === VACIO) return;
        const nodo = rejilla.querySelector(`[data-pieza="${p}"]`);
        nodo.style.transform = `translate(${(pos % N) * 100}%, ${Math.floor(pos / N) * 100}%)`;
      });
    }

    function mover(pieza) {
      if (terminado) return;
      const pos = tablero.indexOf(pieza);
      const hueco = tablero.indexOf(VACIO);
      if (!vecinos(pos).includes(hueco)) { vibrar(15); return; }
      [tablero[pos], tablero[hueco]] = [tablero[hueco], tablero[pos]];
      movimientos++;
      contador.textContent = 'Movimientos: ' + movimientos;
      vibrar(8);
      pintar();
      if (movimientos % MOVS_POR_FALLO === 0) api.fallo();
      if (resuelto()) completado();
    }

    function completado() {
      terminado = true;
      rejilla.classList.add('resuelto');
      referencia.classList.add('visible', 'final');
      setTimeout(() => { if (vivo) api.completar(); }, 1400);
    }

    // Ayuda: enseña la foto completa y numera las piezas
    api.alPedirAyuda(() => {
      rejilla.classList.add('con-numeros');
      referencia.classList.add('visible');
      aviso('Las piezas van en orden: 1, 2, 3… de izquierda a derecha 😉');
      setTimeout(() => { if (!terminado) referencia.classList.remove('visible'); }, 2500);
    });

    return () => { vivo = false; };
  }

  CUMPLE.juegos.puzzle = { montar };
})();
