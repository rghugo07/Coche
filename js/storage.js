/* =====================================================================
   STORAGE.JS — Progreso guardado en localStorage
   Si cierra el móvil o recarga, continúa justo donde lo dejó.
   ===================================================================== */

(function () {
  const CLAVE = 'cumple-sorpresa-v1';

  const estadoInicial = () => ({
    pantalla: 'acceso',   // pantalla actual
    juegoActual: 0,       // índice del juego (0..4); 5 = todos completados
    pistas: [],           // índices de pistas desbloqueadas
    inicio: null,         // timestamp al acertar el PIN
    fin: null,            // timestamp al llegar a la pantalla final
    intentosPin: 0,
    pantallaParams: {},   // datos de la pantalla actual (ej. qué juego)
    historial: [],        // pantallas anteriores, para el botón "Atrás"
  });

  let estado = estadoInicial();

  function cargar() {
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) estado = Object.assign(estadoInicial(), JSON.parse(raw));
    } catch (e) {
      /* modo privado o storage bloqueado: seguimos sin guardar */
    }
    return estado;
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (e) { /* ignorar */ }
  }

  /** Actualiza parte del estado y lo guarda */
  function set(cambios) {
    Object.assign(estado, cambios);
    guardar();
    return estado;
  }

  function get() {
    return estado;
  }

  function borrar() {
    estado = estadoInicial();
    try { localStorage.removeItem(CLAVE); } catch (e) { /* ignorar */ }
  }

  CUMPLE.storage = { cargar, guardar, set, get, borrar };
})();
