// Vincula botones táctiles en pantalla y la barra superior con el motor del juego

export function configurarControlesUI({ juego, entrada }) {
  const btnAudio = document.getElementById('btn-audio');
  const btnMov = document.getElementById('btn-reducir-mov');
  const btnPausa = document.getElementById('btn-pausa');
  const botonesPad = document.querySelectorAll('.btn-pad[data-accion]');

  function sincronizarBotones() {
    const sil = juego.audio.silenciado;
    btnAudio.textContent = sil ? 'AUDIO: OFF' : 'AUDIO: ON';
    btnAudio.setAttribute('aria-pressed', String(sil));

    const red = juego.reducirMovimiento;
    btnMov.textContent = red ? 'MOV: REDUC.' : 'MOV: ON';
    btnMov.setAttribute('aria-pressed', String(red));
  }

  juego.registrarObservadorPreferencias(sincronizarBotones);
  sincronizarBotones();

  btnAudio.addEventListener('click', () => {
    entrada._notificarInteraccion();
    juego.alternarAudio();
    btnAudio.blur();
  });

  btnMov.addEventListener('click', () => {
    entrada._notificarInteraccion();
    juego.alternarReducirMovimiento();
    btnMov.blur();
  });

  btnPausa.addEventListener('click', () => {
    entrada.pulsarAccion('pausa');
    btnPausa.blur();
  });

  // Clic/toque en el canvas calcula coordenadas lógicas (320x180) para menús y diálogos
  juego.canvas.addEventListener('pointerdown', (e) => {
    const rect = juego.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * juego.ancho;
    const y = ((e.clientY - rect.top) / rect.height) * juego.alto;
    entrada.pulsarAccion('confirmar', { x, y });
  });

  // Eventos pointer multi-touch para botones táctiles de celular
  botonesPad.forEach((boton) => {
    const accion = boton.dataset.accion;

    const activar = (e) => {
      e.preventDefault();
      if (accion === 'confirmar') {
        entrada.pulsarAccion('confirmar');
      } else {
        entrada.establecerTactil(`pad-${accion}-${e.pointerId}`, accion, true);
      }
      boton.classList.add('activo');
    };

    const desactivar = (e) => {
      e.preventDefault();
      if (accion !== 'confirmar') {
        entrada.establecerTactil(`pad-${accion}-${e.pointerId}`, accion, false);
      }
      boton.classList.remove('activo');
    };

    boton.addEventListener('pointerdown', activar);
    boton.addEventListener('pointerup', desactivar);
    boton.addEventListener('pointercancel', desactivar);
    boton.addEventListener('pointerleave', desactivar);
  });
}
