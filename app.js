/* =====================================================================
   APP.JS — Arranque y navegación entre pantallas
   ---------------------------------------------------------------------
   Cada pantalla vive en js/pantallas/*.js y cada juego en js/juegos/*.js.
   Se registran en CUMPLE.pantallas y CUMPLE.juegos, y aquí solo
   decidimos cuál se muestra según el progreso guardado.

   Navegación:
     · "← Atrás"  vuelve a la pantalla anterior (historial guardado).
     · "🏠 Inicio" pregunta si ir a la portada o empezar de cero.
   ===================================================================== */

(function () {
  const { el, musica } = CUMPLE.utils;
  const storage = CUMPLE.storage;
  const cfg = CUMPLE.config;

  const raiz = document.getElementById('app');
  const barra = document.getElementById('barra-superior');
  const btnAtras = document.getElementById('btn-atras');
  const btnInicio = document.getElementById('btn-inicio');
  let limpiarPantallaActual = null;
  let actual = null; // { nombre, params } de la pantalla que se ve ahora

  /* Pantallas en las que se ve la barra de progreso + botón de pistas */
  const CON_BARRA = ['recuerdo', 'juego', 'pista'];
  /* La música solo suena al principio (tras abrir la caja fuerte) y al final */
  const CON_MUSICA = ['felicitacion', 'final'];
  const MAX_HISTORIAL = 40;

  /**
   * Navega a una pantalla.
   * @param {string} nombre  clave en CUMPLE.pantallas
   * @param {object} params  datos opcionales para la pantalla (ej. { indice: 2 })
   * @param {object} opts    { sinHistorial: true } para no apuntarla en "Atrás"
   */
  function ir(nombre, params = {}, opts = {}) {
    const pantalla = CUMPLE.pantallas[nombre];
    if (!pantalla) return console.error('Pantalla desconocida:', nombre);

    // Apuntamos la pantalla actual en el historial para poder volver
    let historial = storage.get().historial.slice();
    // (la caja fuerte no se apunta: una vez abierta, no tiene sentido volver a ella)
    if (!opts.sinHistorial && actual && actual.nombre !== 'acceso') {
      historial.push(actual);
      historial = historial.slice(-MAX_HISTORIAL);
    }

    // Limpia la pantalla anterior (timers, listeners de juegos…)
    if (typeof limpiarPantallaActual === 'function') limpiarPantallaActual();
    limpiarPantallaActual = null;

    // Guardamos dónde está para continuar si recarga
    actual = { nombre, params };
    storage.set({ pantalla: nombre, pantallaParams: params, historial });

    const contenedor = el('section', { class: 'pantalla pantalla--' + nombre });
    raiz.innerHTML = '';
    raiz.appendChild(contenedor);
    window.scrollTo(0, 0);

    actualizarBarra(nombre);
    actualizarNavegacion(nombre);
    actualizarMusica(nombre);
    limpiarPantallaActual = pantalla.montar(contenedor, params) || null;

    // Animación de entrada
    requestAnimationFrame(() => contenedor.classList.add('entrando'));
  }

  /** Vuelve a la pantalla anterior */
  function atras() {
    const historial = storage.get().historial.slice();
    const anterior = historial.pop();
    if (!anterior) return;
    storage.set({ historial });
    ir(anterior.nombre, anterior.params || {}, { sinHistorial: true });
  }

  /** Borra todo y vuelve a la caja fuerte */
  function empezarDeCero() {
    musica.parar();
    storage.borrar();
    actual = null;
    ir('acceso', {}, { sinHistorial: true });
  }

  /** Ventana "¿Volver al inicio?" */
  function preguntarInicio() {
    const cerrar = () => { fondo.classList.remove('visible'); setTimeout(() => fondo.remove(), 300); };
    const opcion = (texto, clase, accion) =>
      el('button', { type: 'button', class: 'btn ' + clase, onclick: () => { cerrar(); if (accion) accion(); } }, texto);

    const fondo = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Volver al inicio',
      onclick: (e) => { if (e.target === fondo) cerrar(); } }, [
      el('div', { class: 'modal__caja modal__caja--confirmar' }, [
        el('h2', { class: 'titulo' }, '¿Volver al inicio? 🏠'),
        el('p', { class: 'texto-suave' }, 'Puedes ir a la portada sin perder nada, o empezar todo otra vez desde la caja fuerte.'),
        opcion('Ir a la portada (sin borrar nada)', 'btn--principal', () => ir('felicitacion')),
        opcion('Empezar de cero (borra pistas y tiempo)', 'btn--peligro', empezarDeCero),
        opcion('Cancelar', 'btn--secundario'),
      ]),
    ]);
    document.body.appendChild(fondo);
    requestAnimationFrame(() => fondo.classList.add('visible'));
  }

  /** Muestra u oculta los botones Atrás / Inicio */
  function actualizarNavegacion(nombre) {
    const enAcceso = nombre === 'acceso';
    document.body.classList.toggle('en-acceso', enAcceso);
    btnAtras.hidden = enAcceso || storage.get().historial.length === 0;
    btnInicio.hidden = enAcceso;
  }

  /**
   * Música: suena en la felicitación y en el final; en el resto se para
   * y se oculta el botón 🔊. (Si ella la silencia, se respeta.)
   */
  function actualizarMusica(nombre) {
    const conMusica = CON_MUSICA.includes(nombre);
    document.body.classList.toggle('sin-musica', !conMusica);
    // En la caja fuerte no la paramos: al acertar el PIN arranca justo antes de la felicitación
    if (conMusica) musica.iniciar();
    else if (nombre !== 'acceso') musica.parar();
  }

  /** Barra superior: progreso X/5 + botón "Mis pistas" */
  function actualizarBarra(nombre) {
    const visible = CON_BARRA.includes(nombre);
    barra.hidden = !visible;
    document.body.classList.toggle('con-barra', visible);
    if (!visible) return;
    const total = cfg.juegos.length;
    const hechas = storage.get().pistas.length;
    barra.querySelector('.progreso__relleno').style.width = (hechas / total) * 100 + '%';
    barra.querySelector('.progreso__texto').textContent = `${hechas}/${total} pruebas`;
  }

  /** Arranque */
  function iniciar() {
    // ?reset en la URL → borra el progreso (útil mientras lo pruebas)
    const params = new URLSearchParams(location.search);
    if (params.has('reset')) {
      storage.borrar();
      params.delete('reset');
      const q = params.toString();
      history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    }

    const estado = storage.cargar();

    // Botón de música (flotante)
    const btnMusica = document.getElementById('btn-musica');
    btnMusica.addEventListener('click', () => musica.alternar());
    musica.actualizarBoton();

    // Botones de navegación
    btnAtras.addEventListener('click', atras);
    btnInicio.addEventListener('click', preguntarInicio);

    // Si recarga en una pantalla con música, vuelve a sonar con su primer toque
    // (los móviles no dejan que suene sola sin tocar la pantalla)
    if (estado.inicio) {
      document.addEventListener('pointerdown', function unaVez(e) {
        document.removeEventListener('pointerdown', unaVez);
        const conMusica = CON_MUSICA.includes(storage.get().pantalla);
        if (conMusica && e.target !== btnMusica && e.target !== btnInicio) musica.iniciar();
      });
    }

    // Botón "Mis pistas" de la barra superior
    barra.querySelector('.btn-pistas').addEventListener('click', () => CUMPLE.pantallas.pistas.abrirModal());

    // Reanudar donde lo dejó
    let destino = estado.pantalla || 'acceso';
    if (!estado.inicio) destino = 'acceso';
    if (!CUMPLE.pantallas[destino]) destino = 'acceso';
    ir(destino, destino === estado.pantalla ? estado.pantallaParams || {} : {}, { sinHistorial: true });
  }

  CUMPLE.app = { ir, atras, actualizarBarra };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
