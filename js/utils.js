/* =====================================================================
   UTILS.JS — Utilidades compartidas: DOM, fotos, polaroids, confeti,
   música, textos, tiempo…
   ===================================================================== */

(function () {
  const cfg = CUMPLE.config;

  /* ---------------- DOM ---------------- */

  /**
   * Crea un elemento rápido.
   * el('div', { class: 'x', onclick: fn }, [hijos | 'texto'])
   */
  function el(tag, attrs = {}, hijos = []) {
    const nodo = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') nodo.className = v;
      else if (k === 'html') nodo.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') {
        // Las variables CSS (--rot) necesitan setProperty
        for (const [p, val] of Object.entries(v)) {
          if (p.startsWith('--')) nodo.style.setProperty(p, val);
          else nodo.style[p] = val;
        }
      }
      else if (k.startsWith('on') && typeof v === 'function') nodo.addEventListener(k.slice(2), v);
      else nodo.setAttribute(k, v === true ? '' : v);
    }
    (Array.isArray(hijos) ? hijos : [hijos]).forEach((h) => {
      if (h === null || h === undefined || h === false) return;
      nodo.appendChild(typeof h === 'string' || typeof h === 'number' ? document.createTextNode(h) : h);
    });
    return nodo;
  }

  /** Sustituye {nombre}, {edad}, {lugarRegalo}, {sitioLlaves} en un texto */
  function texto(str) {
    return String(str).replace(/\{(\w+)\}/g, (m, clave) => (clave in cfg ? cfg[clave] : m));
  }

  /* ---------------- FOTOS ---------------- */

  /** Ruta completa de una foto de /assets/fotos/ */
  function rutaFoto(nombre) {
    if (!nombre) return '';
    if (nombre.includes('/')) return nombre; // ya es una ruta
    return cfg.fotos.base + nombre;
  }

  /** Imagen de reserva (SVG) por si falta una foto: así nunca se ve roto */
  function placeholderSVG(etiqueta) {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="#f9d9a8"/><stop offset="1" stop-color="#f4a6b8"/></linearGradient></defs>` +
      `<rect width="400" height="400" fill="url(#g)"/>` +
      `<path d="M200 300 C 90 220 110 130 170 135 C 190 137 200 155 200 165 C 200 155 210 137 230 135 C 290 130 310 220 200 300Z" fill="#fff" opacity=".75"/>` +
      `<text x="200" y="360" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#7a4a3a">${etiqueta || 'foto'}</text>` +
      `</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /**
   * <img> con lazy loading y fallback si la foto no existe.
   * @param {string} nombre  nombre de archivo en assets/fotos o ruta
   * @param {object} opts    { alt, class, eager }
   */
  function foto(nombre, opts = {}) {
    const img = el('img', {
      src: rutaFoto(nombre),
      alt: opts.alt || 'Nosotros',
      class: opts.class,
      loading: opts.eager ? 'eager' : 'lazy',
      decoding: 'async',
      draggable: 'false',
    });
    img.addEventListener('error', function onErr() {
      img.removeEventListener('error', onErr);
      img.src = placeholderSVG(String(nombre).split('/').pop());
    });
    return img;
  }

  /**
   * Marco tipo polaroid.
   * @param {string} nombre  foto
   * @param {string} pie     texto escrito "a mano" debajo
   * @param {object} opts    { rot: grados, class, eager }
   */
  function polaroid(nombre, pie = '', opts = {}) {
    const rot = opts.rot !== undefined ? opts.rot : (Math.random() * 8 - 4).toFixed(1);
    return el('figure', { class: 'polaroid ' + (opts.class || ''), style: { '--rot': rot + 'deg' } }, [
      el('div', { class: 'polaroid__foto' }, foto(nombre, { eager: opts.eager })),
      pie ? el('figcaption', { class: 'polaroid__pie' }, texto(pie)) : null,
    ]);
  }

  /** Precarga fotos (para que el siguiente juego vaya fluido) */
  function precargar(nombres) {
    nombres.forEach((n) => { const i = new Image(); i.src = rutaFoto(n); });
  }

  /** Todas las fotos únicas usadas en la app (para el collage final) */
  function todasLasFotos() {
    const f = cfg.fotos;
    const lista = [
      f.acceso, ...f.felicitacion, ...f.recuerdos, ...f.pistas, ...f.memory,
      f.diferenciasOriginal, f.puzzle, ...(f.extra || []),
    ];
    return [...new Set(lista)];
  }

  /* ---------------- CONFETI ---------------- */

  const COLORES = ['#E8B95A', '#F4A6B8', '#E86A92', '#FFF3DC', '#D4A24C', '#ffffff'];

  /** Lanza confeti. tipo: 'suave' | 'explosion' | 'fiesta' */
  function confeti(tipo = 'suave') {
    if (typeof window.confetti !== 'function') return; // sin internet: no pasa nada
    const base = { colors: COLORES, disableForReducedMotion: true, zIndex: 9999 };
    if (tipo === 'suave') {
      confetti({ ...base, particleCount: 70, spread: 70, origin: { y: 0.65 } });
    } else if (tipo === 'explosion') {
      confetti({ ...base, particleCount: 160, spread: 100, startVelocity: 45, origin: { y: 0.55 } });
      setTimeout(() => confetti({ ...base, particleCount: 80, angle: 60, spread: 60, origin: { x: 0 } }), 250);
      setTimeout(() => confetti({ ...base, particleCount: 80, angle: 120, spread: 60, origin: { x: 1 } }), 400);
    } else if (tipo === 'fiesta') {
      // Lluvia de confeti durante ~4 segundos
      const fin = Date.now() + 4000;
      (function frame() {
        confetti({ ...base, particleCount: 4, angle: 60, spread: 55, origin: { x: 0 } });
        confetti({ ...base, particleCount: 4, angle: 120, spread: 55, origin: { x: 1 } });
        if (Date.now() < fin) requestAnimationFrame(frame);
      })();
      confetti({ ...base, particleCount: 120, spread: 120, origin: { y: 0.4 }, shapes: ['circle', 'square'] });
    }
  }

  /* ---------------- MÚSICA ----------------
     1) Intenta reproducir assets/musica/cancion.mp3
     2) Si no existe, toca una cajita de música con Web Audio
        (melodía de "Cumpleaños feliz", dominio público).
  ------------------------------------------ */
  const musica = (() => {
    let audio = null;
    let ctx = null;
    let synthTimer = null;
    let sonando = false;
    let usandoSynth = false;
    let silenciada = false;
    const boton = () => document.getElementById('btn-musica');

    // Notas: [frecuencia Hz, duración en pulsos]
    const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    const MELODIA = [
      ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
    ];
    const PULSO = 0.42; // segundos por pulso

    let synthActivo = false;
    let salidaRonda = null; // nodo de salida de la vuelta actual (para cortarla al silenciar)

    function nota(freq, t, dur, salida) {
      // Sonido tipo "cajita de música": seno + armónico con caída rápida
      [1, 2].forEach((mult, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq * mult;
        const vol = (i === 0 ? 0.12 : 0.03) * cfg.musica.volumen * 2;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, 0.4) * 1.6);
        osc.connect(g).connect(salida);
        osc.start(t);
        osc.stop(t + Math.max(dur, 0.4) * 1.7);
      });
    }

    function tocarMelodia() {
      if (!synthActivo) return;
      salidaRonda = ctx.createGain();
      salidaRonda.connect(ctx.destination);
      let t = ctx.currentTime + 0.1;
      MELODIA.forEach(([n, p]) => { nota(N[n], t, p * PULSO, salidaRonda); t += p * PULSO; });
      const total = (t - ctx.currentTime + 2.5) * 1000; // pausa entre vueltas
      synthTimer = setTimeout(tocarMelodia, total);
    }

    function iniciarSynth() {
      usandoSynth = true;
      if (!ctx || synthActivo) return;
      synthActivo = true;
      ctx.resume();
      tocarMelodia();
    }

    function pararSynth() {
      synthActivo = false;
      clearTimeout(synthTimer);
      if (salidaRonda) { try { salidaRonda.disconnect(); } catch (e) { /* ya desconectado */ } }
    }

    /** Llamar SIEMPRE desde un toque del usuario (los móviles lo exigen) */
    function iniciar() {
      if (silenciada) return;
      // Si ya "sonaba" pero el móvil la bloqueó (sin toque previo), reintentamos
      if (sonando) {
        if (ctx) ctx.resume();
        if (audio && !usandoSynth && audio.paused) audio.play().catch(() => {});
        return;
      }
      sonando = true;
      actualizarBoton();
      // Creamos el AudioContext dentro del gesto para que el móvil lo permita
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        ctx.resume();
      } catch (e) { ctx = null; }

      if (usandoSynth) return iniciarSynth();
      if (!audio) {
        audio = new Audio(cfg.musica.archivo);
        audio.loop = true;
        audio.volume = cfg.musica.volumen;
        audio.addEventListener('error', () => { if (sonando) iniciarSynth(); else usandoSynth = true; });
      }
      audio.play().catch(() => { if (sonando && !usandoSynth) iniciarSynth(); });
    }

    function parar() {
      sonando = false;
      pararSynth();
      if (audio) audio.pause();
      actualizarBoton();
    }

    function alternar() {
      if (sonando) { silenciada = true; parar(); }
      else { silenciada = false; iniciar(); }
    }

    function actualizarBoton() {
      const b = boton();
      if (!b) return;
      b.textContent = sonando ? '🔊' : '🔈';
      b.setAttribute('aria-label', sonando ? 'Silenciar música' : 'Activar música');
      b.classList.toggle('apagado', !sonando);
    }

    return { iniciar, parar, alternar, actualizarBoton, get sonando() { return sonando; } };
  })();

  /* ---------------- VARIOS ---------------- */

  function barajar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  /** 3725000 ms → "1 h 2 min 5 s" */
  function formatoTiempo(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const seg = s % 60;
    return [h ? h + ' h' : '', m ? m + ' min' : '', seg + ' s'].filter(Boolean).join(' ');
  }

  /** Mensajito flotante temporal */
  function aviso(msg, tipo = '') {
    const t = el('div', { class: 'aviso ' + tipo, role: 'status' }, msg);
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('visible'));
    setTimeout(() => { t.classList.remove('visible'); setTimeout(() => t.remove(), 400); }, 2600);
  }

  function vibrar(patron = 30) {
    if (navigator.vibrate) try { navigator.vibrate(patron); } catch (e) { /* ignorar */ }
  }

  const params = new URLSearchParams(location.search);
  const modoDebug = params.has('debug');
  const modoCalibrar = params.has('calibrar');

  /** Elige un elemento al azar de una lista */
  const alAzar = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Registros donde cada archivo de pantalla/juego se apunta
  CUMPLE.pantallas = CUMPLE.pantallas || {};
  CUMPLE.juegos = CUMPLE.juegos || {};

  CUMPLE.utils = {
    el, texto, rutaFoto, foto, polaroid, precargar, todasLasFotos, placeholderSVG,
    confeti, musica, barajar, esperar, formatoTiempo, aviso, vibrar, alAzar,
    modoDebug, modoCalibrar,
  };
})();
