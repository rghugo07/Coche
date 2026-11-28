/* =====================================================================
   JUEGO 2 — ADIVINANZAS SOBRE ELLA (trivia de 4 opciones)
   Las preguntas se editan en js/config.js → trivia
   Si falla, puede volver a intentarlo. Ayuda: elimina 2 opciones malas.
   ===================================================================== */

(function () {
  const { el, texto, alAzar, vibrar, esperar, barajar } = CUMPLE.utils;
  const cfg = CUMPLE.config;

  function montar(area, api) {
    const preguntas = cfg.trivia;
    let actual = 0;
    let vivo = true;
    let bloqueado = false;

    const progreso = el('p', { class: 'trivia__progreso' });
    const pregunta = el('h3', { class: 'trivia__pregunta' });
    const opciones = el('div', { class: 'trivia__opciones' });
    const feedback = el('p', { class: 'trivia__feedback', role: 'status' });
    const tarjeta = el('div', { class: 'trivia tarjeta' }, [progreso, pregunta, opciones, feedback]);
    area.append(tarjeta);

    function pintar() {
      const p = preguntas[actual];
      progreso.textContent = `Pregunta ${actual + 1} de ${preguntas.length}`;
      pregunta.textContent = texto(p.pregunta);
      feedback.textContent = '';
      feedback.className = 'trivia__feedback';
      opciones.innerHTML = '';
      p.opciones.forEach((op, i) => {
        opciones.appendChild(el('button', {
          type: 'button',
          class: 'opcion',
          'data-i': i,
          onclick: (e) => responder(i, e.currentTarget),
        }, [el('span', { class: 'opcion__letra' }, 'ABCD'[i]), texto(op)]));
      });
      tarjeta.classList.remove('entrar');
      void tarjeta.offsetWidth; // reinicia la animación
      tarjeta.classList.add('entrar');
    }

    async function responder(i, boton) {
      if (bloqueado || boton.disabled) return;
      const p = preguntas[actual];
      if (i === p.correcta) {
        bloqueado = true;
        boton.classList.add('correcta');
        feedback.textContent = alAzar(['¡Correcto! 🥰', '¡Eso es! ✨', '¡Bien! Me conoces… digo, te conoces 😂', '¡Perfecto! 💛']);
        feedback.classList.add('ok');
        vibrar(20);
        await esperar(1100);
        if (!vivo) return;
        actual++;
        bloqueado = false;
        if (actual >= preguntas.length) api.completar();
        else pintar();
      } else {
        boton.classList.add('incorrecta');
        boton.disabled = true;
        feedback.textContent = alAzar(cfg.triviaMensajesError);
        feedback.className = 'trivia__feedback mal';
        vibrar([50, 30, 50]);
        api.fallo();
      }
    }

    // Ayuda: quita 2 opciones incorrectas (o las que queden) de la pregunta actual
    api.alPedirAyuda(() => {
      const p = preguntas[actual];
      const malas = [...opciones.children].filter((b) => Number(b.dataset.i) !== p.correcta && !b.disabled);
      barajar(malas).slice(0, 2).forEach((b) => { b.disabled = true; b.classList.add('descartada'); });
      feedback.textContent = 'Te he quitado dos opciones 😉';
      feedback.className = 'trivia__feedback';
    });

    pintar();
    return () => { vivo = false; };
  }

  CUMPLE.juegos.trivia = { montar };
})();
