/* =====================================================================
   JUEGO 3 — COME-COCOS (versión sencilla)
   ---------------------------------------------------------------------
   · Laberinto en cuadrícula, una cumpleañera glotona y 2 fantasmas.
   · Controles: deslizar el dedo, cruceta en pantalla o flechas.
   · 3 vidas. Si las pierde todas cuenta como fallo y vuelve a empezar.
   · A los 2:30 los fantasmas se duermen (para no pasar de ~3 min).
   · Ayuda ("dame una pista"): los fantasmas van mucho más lentos.
   ===================================================================== */

(function () {
  const { el, vibrar } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  // # = pared · . = puntito · P = salida jugadora · G = salida fantasma
  const MAPA = [
    '###############',
    '#......#......#',
    '#.##.#.#.#.##.#',
    '#....#...#....#',
    '##.#.##.##.#.##',
    '#..#.......#..#',
    '#.##.##G##.##.#',
    '#......G......#',
    '#.##.#####.##.#',
    '#....#...#....#',
    '##.#.#.#.#.#.##',
    '#......P......#',
    '#.####.#.####.#',
    '#.............#',
    '###############',
  ];
  const W = MAPA[0].length;
  const H = MAPA.length;
  const DIRS = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] };
  const QUIETO = [0, 0];

  const libre = (x, y) => y >= 0 && y < H && x >= 0 && x < W && MAPA[y][x] !== '#';
  const mismaDir = (a, b) => a[0] === b[0] && a[1] === b[1];
  const opuesta = (d) => [-d[0], -d[1]];

  function montar(area, api) {
    const opts = cfg.comecocos;
    let vivo = true;
    let raf = 0;

    /* ---------- DOM ---------- */
    const hudVidas = el('span');
    const hudPuntos = el('span');
    const hudTiempo = el('span');
    const canvas = el('canvas', { class: 'comecocos__canvas', 'aria-label': 'Laberinto del come-cocos' });
    const overlay = el('div', { class: 'comecocos__overlay' });
    const marco = el('div', { class: 'comecocos__marco' }, [canvas, overlay]);

    const cruceta = el('div', { class: 'cruceta' }, [
      ['arriba', '▲'], ['izquierda', '◀'], ['derecha', '▶'], ['abajo', '▼'],
    ].map(([d, s]) => el('button', {
      type: 'button',
      class: 'cruceta__btn cruceta__btn--' + d,
      'aria-label': d,
      onpointerdown: (e) => { e.preventDefault(); orden(d); },
    }, s)));

    area.append(el('div', { class: 'comecocos__hud' }, [hudVidas, hudPuntos, hudTiempo]), marco, cruceta);

    /* ---------- Estado ---------- */
    let puntos, jugadora, fantasmas, vidas, estado, tiempoJuego = 0, modoFacil = false, dormidos = false;
    let pausaHasta = 0;
    let graciaHasta = 0; // tras empezar o perder una vida, los fantasmas esperan un poquito
    let ts = 20; // tamaño de casilla en px
    const ctx = canvas.getContext('2d');

    function crearEntidad(x, y, velocidad, color) {
      return { x, y, sx: x, sy: y, dir: QUIETO, sig: QUIETO, prog: 0, vel: velocidad, color };
    }

    function reiniciarPartida() {
      puntos = new Set();
      const salidasG = [];
      let p = [7, 11];
      MAPA.forEach((fila, y) => [...fila].forEach((c, x) => {
        if (c === '.') puntos.add(x + ',' + y);
        if (c === 'P') p = [x, y];
        if (c === 'G') salidasG.push([x, y]);
      }));
      jugadora = crearEntidad(p[0], p[1], opts.velocidadJugadora);
      const colores = ['#E86A92', '#B48CF0'];
      fantasmas = salidasG.map(([x, y], i) => Object.assign(crearEntidad(x, y, velFantasma(), colores[i % 2]), { tipo: i % 2 ? 'despistado' : 'perseguidor' }));
      vidas = opts.vidas;
      estado = 'listo';
      mostrarOverlay('Desliza o usa las flechas<br>para empezar 🎂');
      actualizarHud();
    }

    function velFantasma() { return modoFacil ? opts.velocidadFantasmasFacil : opts.velocidadFantasmas; }

    function recolocar() {
      [jugadora, ...fantasmas].forEach((e) => { e.x = e.sx; e.y = e.sy; e.prog = 0; e.dir = QUIETO; e.sig = QUIETO; });
    }

    /* ---------- Overlay de mensajes ---------- */
    function mostrarOverlay(html, boton) {
      overlay.innerHTML = '';
      overlay.appendChild(el('p', { html }));
      if (boton) overlay.appendChild(el('button', { type: 'button', class: 'btn btn--principal', onclick: boton.accion }, boton.texto));
      overlay.classList.add('visible');
    }
    const ocultarOverlay = () => overlay.classList.remove('visible');

    /* ---------- Controles ---------- */
    function orden(nombre) {
      const d = DIRS[nombre];
      if (!d) return;
      if (estado === 'listo') empezar();
      if (estado !== 'jugando') return;
      jugadora.sig = d;
      // Dar media vuelta se permite en cualquier momento
      if (jugadora.prog > 0 && mismaDir(d, opuesta(jugadora.dir))) {
        jugadora.x += jugadora.dir[0];
        jugadora.y += jugadora.dir[1];
        jugadora.prog = 1 - jugadora.prog;
        jugadora.dir = d;
      }
    }

    function onKey(e) {
      const mapa = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izquierda', ArrowRight: 'derecha', w: 'arriba', s: 'abajo', a: 'izquierda', d: 'derecha' };
      if (mapa[e.key]) { e.preventDefault(); orden(mapa[e.key]); }
    }
    document.addEventListener('keydown', onKey);

    // Deslizar el dedo sobre el laberinto
    let toque = null;
    marco.addEventListener('touchstart', (e) => { toque = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    marco.addEventListener('touchmove', (e) => {
      if (!toque) return;
      e.preventDefault();
      const dx = e.touches[0].clientX - toque.x;
      const dy = e.touches[0].clientY - toque.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      orden(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'derecha' : 'izquierda') : (dy > 0 ? 'abajo' : 'arriba'));
      toque = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: false });
    marco.addEventListener('touchend', () => { toque = null; });
    marco.addEventListener('click', () => { if (estado === 'listo') empezar(); });

    function empezar() {
      estado = 'jugando';
      ocultarOverlay();
      graciaHasta = performance.now() + 1000;
    }

    /* ---------- Movimiento ---------- */
    // Avanza una entidad por la cuadrícula; "decidir" se llama en el centro de cada casilla
    function mover(e, dt, decidir, alLlegar) {
      let resto = e.vel * dt;
      let seguridad = 10;
      while (resto > 0 && seguridad--) {
        if (e.prog === 0) {
          decidir(e);
          if (mismaDir(e.dir, QUIETO)) return;
        }
        const falta = 1 - e.prog;
        if (resto < falta) { e.prog += resto; resto = 0; }
        else {
          resto -= falta;
          e.x += e.dir[0];
          e.y += e.dir[1];
          e.prog = 0;
          if (alLlegar) alLlegar(e);
        }
      }
    }

    function decidirJugadora(e) {
      if (!mismaDir(e.sig, QUIETO) && libre(e.x + e.sig[0], e.y + e.sig[1])) e.dir = e.sig;
      else if (!libre(e.x + e.dir[0], e.y + e.dir[1])) e.dir = QUIETO;
    }

    function decidirFantasma(f) {
      const opciones = Object.values(DIRS).filter((d) =>
        libre(f.x + d[0], f.y + d[1]) && !mismaDir(d, opuesta(f.dir)));
      if (!opciones.length) { f.dir = opuesta(f.dir); return; }
      // Objetivo: el perseguidor va a por ella; el despistado apunta por delante o va al azar
      let objetivo = [jugadora.x, jugadora.y];
      if (f.tipo === 'despistado') objetivo = [jugadora.x + jugadora.dir[0] * 4, jugadora.y + jugadora.dir[1] * 4];
      const azar = f.tipo === 'despistado' ? 0.35 : 0.15;
      if (Math.random() < azar) { f.dir = opciones[Math.floor(Math.random() * opciones.length)]; return; }
      opciones.sort((a, b) =>
        Math.hypot(f.x + a[0] - objetivo[0], f.y + a[1] - objetivo[1]) -
        Math.hypot(f.x + b[0] - objetivo[0], f.y + b[1] - objetivo[1]));
      f.dir = opciones[0];
    }

    function comer(e) {
      const k = e.x + ',' + e.y;
      if (puntos.delete(k)) {
        actualizarHud();
        if (puntos.size === 0) ganar();
      }
    }

    const posicion = (e) => [e.x + e.dir[0] * e.prog, e.y + e.dir[1] * e.prog];

    function comprobarChoques() {
      if (dormidos) return;
      const [px, py] = posicion(jugadora);
      for (const f of fantasmas) {
        const [fx, fy] = posicion(f);
        if (Math.hypot(px - fx, py - fy) < 0.62) return pillada();
      }
    }

    function pillada() {
      vidas--;
      vibrar([80, 50, 80]);
      actualizarHud();
      if (vidas > 0) {
        estado = 'pausa';
        mostrarOverlay('¡Ay! Te han pillado 👻<br>Te quedan ' + '❤️'.repeat(vidas));
        pausaHasta = performance.now() + 1400;
        recolocar();
      } else {
        estado = 'perdido';
        api.fallo();
        mostrarOverlay('Los fantasmas ganan esta vez… 👻<br>¡Pero tú puedes!', {
          texto: 'Reintentar', accion: () => reiniciarPartida(),
        });
      }
    }

    function ganar() {
      estado = 'ganado';
      mostrarOverlay('¡Todo comido! 🎉');
      setTimeout(() => { if (vivo) api.completar(); }, 900);
    }

    function actualizarHud() {
      hudVidas.textContent = '❤️'.repeat(Math.max(vidas, 0)) || '💔';
      hudPuntos.textContent = '● ' + puntos.size;
      const s = Math.floor(tiempoJuego);
      hudTiempo.textContent = `⏱️ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    /* ---------- Bucle principal ---------- */
    let ultimo = performance.now();
    function bucle(ahora) {
      if (!vivo) return;
      const dt = Math.min((ahora - ultimo) / 1000, 0.05);
      ultimo = ahora;

      if (estado === 'pausa' && ahora > pausaHasta) { estado = 'jugando'; ocultarOverlay(); graciaHasta = ahora + 900; }

      if (estado === 'jugando') {
        tiempoJuego += dt;
        if (!dormidos && tiempoJuego >= opts.segundosHastaQueSeDuermen) {
          dormidos = true;
          CUMPLE.utils.aviso('Los fantasmas se han ido a dormir 😴');
        }
        mover(jugadora, dt, decidirJugadora, comer);
        if (!dormidos && ahora > graciaHasta) fantasmas.forEach((f) => { f.vel = velFantasma(); mover(f, dt, decidirFantasma); });
        comprobarChoques();
        actualizarHud();
      }
      dibujar(ahora);
      raf = requestAnimationFrame(bucle);
    }

    /* ---------- Dibujo ---------- */
    function redimensionar() {
      const ancho = Math.min(marco.parentElement.clientWidth, 440);
      ts = Math.floor(ancho / W);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = ts * W * dpr;
      canvas.height = ts * H * dpr;
      canvas.style.width = ts * W + 'px';
      canvas.style.height = ts * H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function dibujar(t) {
      ctx.fillStyle = '#3A2233';
      ctx.fillRect(0, 0, W * ts, H * ts);

      // Paredes: bloques redondeados que se unen con sus vecinos
      ctx.fillStyle = '#F4A6B8';
      const m = ts * 0.18;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (MAPA[y][x] !== '#') continue;
        redondeado(x * ts + m, y * ts + m, ts - 2 * m, ts - 2 * m, ts * 0.2);
        if (x + 1 < W && MAPA[y][x + 1] === '#') ctx.fillRect(x * ts + ts / 2, y * ts + m, ts, ts - 2 * m);
        if (y + 1 < H && MAPA[y + 1][x] === '#') ctx.fillRect(x * ts + m, y * ts + ts / 2, ts - 2 * m, ts);
      }

      // Puntitos dorados
      ctx.fillStyle = '#F7D58B';
      puntos.forEach((k) => {
        const [x, y] = k.split(',').map(Number);
        ctx.beginPath();
        ctx.arc(x * ts + ts / 2, y * ts + ts / 2, ts * 0.12, 0, Math.PI * 2);
        ctx.fill();
      });

      fantasmas.forEach((f) => dibujarFantasma(f, t));
      dibujarJugadora(t);
    }

    function redondeado(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.fill();
    }

    function dibujarJugadora(t) {
      const [x, y] = posicion(jugadora);
      const cx = x * ts + ts / 2, cy = y * ts + ts / 2, r = ts * 0.42;
      const d = mismaDir(jugadora.dir, QUIETO) ? [1, 0] : jugadora.dir;
      const ang = Math.atan2(d[1], d[0]);
      const boca = estado === 'jugando' && !mismaDir(jugadora.dir, QUIETO) ? Math.abs(Math.sin(t / 90)) * 0.7 + 0.05 : 0.3;
      ctx.fillStyle = '#E8B95A';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, ang + boca, ang + Math.PI * 2 - boca);
      ctx.closePath();
      ctx.fill();
      // Gorrito de fiesta 🎉
      ctx.fillStyle = '#E86A92';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.45, cy - r * 0.75);
      ctx.lineTo(cx + r * 0.35, cy - r * 0.85);
      ctx.lineTo(cx - r * 0.1, cy - r * 1.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFF3DC';
      ctx.beginPath();
      ctx.arc(cx - r * 0.1, cy - r * 1.7, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    function dibujarFantasma(f, t) {
      const [x, y] = posicion(f);
      const cx = x * ts + ts / 2, cy = y * ts + ts / 2, r = ts * 0.42;
      ctx.globalAlpha = dormidos ? 0.55 : 1;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.1, r, Math.PI, 0);
      // Bajo ondulado
      const base = cy + r * 0.85, ondas = 3, ancho = (2 * r) / ondas;
      ctx.lineTo(cx + r, base);
      for (let i = 0; i < ondas; i++) {
        const x0 = cx + r - i * ancho;
        ctx.quadraticCurveTo(x0 - ancho / 2, base - r * 0.35 * (1 + Math.sin(t / 120 + i) * 0.3), x0 - ancho, base);
      }
      ctx.closePath();
      ctx.fill();
      // Ojos
      if (dormidos) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = Math.max(1, ts * 0.06);
        [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(cx + s * r * 0.35, cy - r * 0.15, r * 0.18, 0.2, Math.PI - 0.2); ctx.stroke(); });
        ctx.fillStyle = '#fff';
        ctx.font = `${Math.round(ts * 0.5)}px Fredoka, sans-serif`;
        ctx.fillText('z', cx + r * 0.7, cy - r * 1.1 - Math.sin(t / 300) * 3);
      } else {
        const d = f.dir;
        [-1, 1].forEach((s) => {
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(cx + s * r * 0.35, cy - r * 0.15, r * 0.24, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3A2233';
          ctx.beginPath(); ctx.arc(cx + s * r * 0.35 + d[0] * r * 0.1, cy - r * 0.15 + d[1] * r * 0.1, r * 0.11, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.globalAlpha = 1;
    }

    /* ---------- Ayuda: fantasmas lentos ---------- */
    api.alPedirAyuda(() => {
      modoFacil = true;
      api.ocultarAyuda();
      CUMPLE.utils.aviso('Modo tranquilo: los fantasmas van a cámara lenta 🐢');
    });

    /* ---------- Arranque ---------- */
    reiniciarPartida();
    redimensionar();
    window.addEventListener('resize', redimensionar);
    raf = requestAnimationFrame(bucle);

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', redimensionar);
    };
  }

  CUMPLE.juegos.comecocos = { montar };
})();
