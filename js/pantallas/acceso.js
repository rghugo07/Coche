/* =====================================================================
   PANTALLA 1 — ACCESO (caja fuerte con PIN)
   ===================================================================== */

(function () {
  const { el, foto, polaroid, texto, confeti, musica, vibrar, esperar } = CUMPLE.utils;
  const cfg = CUMPLE.config;
  const c = cfg.acceso;

  function montar(cont) {
    const storage = CUMPLE.storage;
    let codigo = '';
    let bloqueado = false;
    let indiceMensaje = 0;

    // Fondo: foto nuestra con overlay oscuro suave
    const fondo = el('div', { class: 'acceso__fondo' }, foto(cfg.fotos.acceso, { eager: true }));

    const casillas = el('div', { class: 'pin__casillas', 'aria-live': 'polite' },
      [0, 1, 2, 3].map(() => el('span', { class: 'pin__casilla' })));

    const mensaje = el('p', { class: 'acceso__mensaje', role: 'alert' });
    const pistaExtra = el('p', { class: 'acceso__pista-extra' }, '💡 ' + c.pistaExtra);
    if (storage.get().intentosPin >= c.intentosParaPistaExtra) pistaExtra.classList.add('visible');

    const caja = el('div', { class: 'caja-fuerte' }, [
      el('div', { class: 'caja-fuerte__candado', 'aria-hidden': 'true' }, '🔒'),
      el('h1', { class: 'caja-fuerte__titulo' }, c.titulo),
      el('p', { class: 'caja-fuerte__sub' }, c.subtitulo),
      casillas,
      el('p', { class: 'acceso__pista' }, '“' + texto(c.pista) + '”'),
      pistaExtra,
      mensaje,
      teclado(),
    ]);

    cont.append(
      fondo,
      el('div', { class: 'acceso__contenido' }, [
        polaroid(cfg.fotos.acceso, 'Solo para ti 🤫', { rot: -4, class: 'acceso__polaroid', eager: true }),
        caja,
      ])
    );

    /* Teclado numérico */
    function teclado() {
      const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'borrar', '0', 'ok'];
      return el('div', { class: 'teclado' }, teclas.map((t) =>
        el('button', {
          type: 'button',
          class: 'tecla' + (t === 'borrar' || t === 'ok' ? ' tecla--accion' : ''),
          'aria-label': t === 'borrar' ? 'Borrar' : t === 'ok' ? 'Comprobar' : t,
          onclick: () => pulsar(t),
        }, t === 'borrar' ? '⌫' : t === 'ok' ? '✓' : t)
      ));
    }

    function pintarCasillas() {
      [...casillas.children].forEach((s, i) => {
        s.classList.toggle('llena', i < codigo.length);
        s.textContent = i < codigo.length ? '•' : '';
      });
    }

    function pulsar(t) {
      if (bloqueado) return;
      vibrar(10);
      mensaje.textContent = '';
      if (t === 'borrar') codigo = codigo.slice(0, -1);
      else if (t === 'ok') return comprobar();
      else if (codigo.length < 4) codigo += t;
      pintarCasillas();
      if (codigo.length === 4) comprobar();
    }

    async function comprobar() {
      if (codigo.length < 4) { mensaje.textContent = 'Son 4 cifras 😉'; return; }
      bloqueado = true;
      if (codigo === c.pin) return acierto();

      // Fallo
      const intentos = storage.get().intentosPin + 1;
      storage.set({ intentosPin: intentos });
      vibrar([60, 40, 60]);
      caja.classList.add('temblar');
      mensaje.textContent = c.mensajesError[indiceMensaje++ % c.mensajesError.length];
      if (intentos >= c.intentosParaPistaExtra) pistaExtra.classList.add('visible');
      await esperar(500);
      caja.classList.remove('temblar');
      codigo = '';
      pintarCasillas();
      bloqueado = false;
    }

    async function acierto() {
      // Este toque es un gesto del usuario → podemos arrancar la música
      musica.iniciar();
      caja.classList.add('abierta');
      caja.querySelector('.caja-fuerte__candado').textContent = '🔓';
      mensaje.textContent = '¡Abierta! ✨';
      confeti('explosion');
      if (!storage.get().inicio) storage.set({ inicio: Date.now() });
      await esperar(1600);
      CUMPLE.app.ir('felicitacion');
    }

    // Teclado físico (por si lo abre en el ordenador)
    function onKey(e) {
      if (/^[0-9]$/.test(e.key)) pulsar(e.key);
      else if (e.key === 'Backspace') pulsar('borrar');
      else if (e.key === 'Enter') pulsar('ok');
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }

  CUMPLE.pantallas.acceso = { montar };
})();
