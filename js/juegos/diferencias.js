/* =====================================================================
   JUEGO 4 — BUSCAR LAS 5 DIFERENCIAS
   ---------------------------------------------------------------------
   Fotos: assets/fotos/diferencias-original.jpg y diferencias-editada.jpg
   Posiciones de las diferencias: js/config.js → diferencias (en %)
   Truco: abre la web con ?calibrar y toca la foto para ver coordenadas.
   Ayuda: señala una diferencia que aún no ha encontrado.
   ===================================================================== */

(function () {
  const { el, foto, vibrar, modoCalibrar, aviso } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(area, api) {
    const difs = cfg.diferencias;
    const encontradas = new Set();
    let terminado = false;
    const registroCalibrar = [];

    const contador = el('p', { class: 'diferencias__contador' });
    const marcos = [cfg.fotos.diferenciasOriginal, cfg.fotos.diferenciasEditada].map((nombre, i) => {
      const img = foto(nombre, { eager: true, alt: i ? 'Foto editada' : 'Foto original' });
      const marco = el('div', { class: 'diferencias__marco' }, [img, el('span', { class: 'diferencias__etiqueta' }, i ? 'B' : 'A')]);
      // Ajusta la proporción del marco a la de la foto real
      img.addEventListener('load', () => {
        if (img.naturalWidth) marco.style.aspectRatio = img.naturalWidth + ' / ' + img.naturalHeight;
      });
      marco.addEventListener('click', (e) => tocar(e, marco));
      return marco;
    });

    const panelCalibrar = modoCalibrar ? el('pre', { class: 'calibrar' }, 'Modo calibrar: toca las diferencias…') : null;

    area.append(contador, el('div', { class: 'diferencias' }, marcos), panelCalibrar);
    actualizar();

    function tocar(e, marco) {
      if (terminado) return;
      const r = marco.getBoundingClientRect();
      const xPct = ((e.clientX - r.left) / r.width) * 100;
      const yPct = ((e.clientY - r.top) / r.height) * 100;

      if (modoCalibrar) {
        registroCalibrar.push(`{ x: ${Math.round(xPct)}, y: ${Math.round(yPct)}, r: 9 },`);
        panelCalibrar.textContent = 'Copia esto en config.js → diferencias:\n' + registroCalibrar.join('\n');
      }

      // ¿Ha tocado cerca de alguna diferencia?
      const indice = difs.findIndex((d, i) => {
        if (encontradas.has(i)) return false;
        const dx = ((xPct - d.x) / 100) * r.width;
        const dy = ((yPct - d.y) / 100) * r.height;
        const radio = (d.r / 100) * r.width * 1.25; // un poco de margen para dedos
        return Math.hypot(dx, dy) <= radio;
      });

      if (indice >= 0) {
        encontradas.add(indice);
        vibrar(25);
        marcar(indice, 'diferencias__circulo');
        actualizar();
        if (encontradas.size === difs.length) {
          terminado = true;
          setTimeout(() => api.completar(), 700);
        }
      } else {
        // Cruz roja donde ha tocado
        const yaEncontradaCerca = difs.some((d, i) => encontradas.has(i) &&
          Math.hypot(((xPct - d.x) / 100) * r.width, ((yPct - d.y) / 100) * r.height) <= (d.r / 100) * r.width * 1.25);
        if (yaEncontradaCerca) return; // tocar una ya encontrada no cuenta como fallo
        const cruz = el('span', { class: 'diferencias__fallo', style: { left: xPct + '%', top: yPct + '%' } }, '✕');
        marco.appendChild(cruz);
        setTimeout(() => cruz.remove(), 800);
        vibrar([40, 30, 40]);
        api.fallo();
      }
    }

    /** Dibuja un círculo en la diferencia i, en ambas fotos */
    function marcar(i, clase) {
      const d = difs[i];
      return marcos.map((m) => {
        const c = el('span', { class: clase, style: { left: d.x + '%', top: d.y + '%', width: d.r * 2 + '%' } });
        m.appendChild(c);
        return c;
      });
    }

    function actualizar() {
      contador.innerHTML = `Encontradas: <strong>${encontradas.size}/${difs.length}</strong>`;
    }

    // Ayuda: hace parpadear una diferencia pendiente
    api.alPedirAyuda(() => {
      const pendiente = difs.findIndex((d, i) => !encontradas.has(i));
      if (pendiente < 0) return;
      const pistas = marcar(pendiente, 'diferencias__pista');
      aviso('Mira donde parpadea 👀');
      setTimeout(() => pistas.forEach((p) => p.remove()), 2600);
    });
  }

  CUMPLE.juegos.diferencias = { montar };
})();
