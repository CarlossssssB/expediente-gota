// Bucle principal del juego con paso fijo a 60 FPS y gestor de escenas

import { cargarDatosGuardados, guardarDatos } from './Almacenamiento.js';

export class Juego {
  constructor({ canvas, entrada, audio, sprites }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.ancho = canvas.width; // 320
    this.alto = canvas.height; // 180

    this.entrada = entrada;
    this.audio = audio;
    this.sprites = sprites;

    const preferencias = cargarDatosGuardados();
    this.reducirMovimiento = Boolean(preferencias.reducirMovimiento);
    this.audio.establecerSilencio(Boolean(preferencias.silenciado));

    // Estadísticas acumuladas durante toda la campaña (3 niveles + jefe)
    this.estadisticas = {
      tiempoTotalSeg: 0,
      gotasRecolectadas: 0,
      gotasTotales: 0,
      enemigosLimpiados: 0,
    };

    this.escenaActual = null;
    this._corriendo = false;
    this._ultimoTiempo = 0;
    this._acumulador = 0;
    this._pasoFijo = 1 / 60;

    this._onCambioPreferencias = null;
    this._bucle = this._bucle.bind(this);
  }

  registrarObservadorPreferencias(cb) {
    this._onCambioPreferencias = cb;
  }

  alternarAudio() {
    const nuevoSilencio = !this.audio.silenciado;
    this.audio.establecerSilencio(nuevoSilencio);
    guardarDatos({ silenciado: nuevoSilencio });
    if (this._onCambioPreferencias) this._onCambioPreferencias();
    return nuevoSilencio;
  }

  alternarReducirMovimiento() {
    this.reducirMovimiento = !this.reducirMovimiento;
    guardarDatos({ reducirMovimiento: this.reducirMovimiento });
    document.body.classList.toggle('reducir-movimiento', this.reducirMovimiento);
    if (this._onCambioPreferencias) this._onCambioPreferencias();
    return this.reducirMovimiento;
  }

  reiniciarCampana() {
    this.estadisticas = {
      tiempoTotalSeg: 0,
      gotasRecolectadas: 0,
      gotasTotales: 0,
      enemigosLimpiados: 0,
    };
  }

  cambiarEscena(nuevaEscena) {
    if (this.escenaActual && this.escenaActual.salir) {
      this.escenaActual.salir();
    }
    this.escenaActual = nuevaEscena;
    if (this.escenaActual && this.escenaActual.entrar) {
      this.escenaActual.entrar();
    }
  }

  iniciar() {
    document.body.classList.toggle('reducir-movimiento', this.reducirMovimiento);
    this._corriendo = true;
    this._ultimoTiempo = performance.now();
    requestAnimationFrame(this._bucle);
  }

  _bucle(ahora) {
    if (!this._corriendo) return;

    // Limitamos el delta máximo para evitar saltos bruscos si la pestaña pierde foco
    const delta = Math.min(0.1, (ahora - this._ultimoTiempo) / 1000);
    this._ultimoTiempo = ahora;
    this._acumulador += delta;

    // Paso lógico fijo a 60 FPS estables
    while (this._acumulador >= this._pasoFijo) {
      if (this.escenaActual && this.escenaActual.actualizar) {
        this.escenaActual.actualizar(this._pasoFijo);
      }
      this.entrada.limpiarFrame();
      this._acumulador -= this._pasoFijo;
    }

    // Dibujado con pixel art nítido
    this.ctx.imageSmoothingEnabled = false;
    if (this.escenaActual && this.escenaActual.dibujar) {
      this.escenaActual.dibujar(this.ctx);
    }

    requestAnimationFrame(this._bucle);
  }
}
