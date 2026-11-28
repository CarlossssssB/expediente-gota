// Controla la entrada unificada de teclado, puntero y botones táctiles multi-touch

export class Entrada {
  constructor() {
    this.mantenidas = {
      izquierda: false,
      derecha: false,
      arriba: false,
      abajo: false,
      saltar: false,
      disparar: false,
      confirmar: false,
      pausa: false,
    };

    this.recienPresionadas = {
      izquierda: false,
      derecha: false,
      arriba: false,
      abajo: false,
      saltar: false,
      disparar: false,
      confirmar: false,
      pausa: false,
    };

    // Coordenadas lógicas (320x180) del último clic/toque sobre el canvas
    this.toqueCanvas = null;

    this._anteriores = { ...this.mantenidas };
    this._teclasActivas = new Set();
    this._tactilesActivos = new Map();
    this._alInteractuar = null;

    this._enKeyDown = this._enKeyDown.bind(this);
    this._enKeyUp = this._enKeyUp.bind(this);
  }

  iniciar(alInteractuar) {
    this._alInteractuar = alInteractuar;
    window.addEventListener('keydown', this._enKeyDown);
    window.addEventListener('keyup', this._enKeyUp);
  }

  destruir() {
    window.removeEventListener('keydown', this._enKeyDown);
    window.removeEventListener('keyup', this._enKeyUp);
  }

  _notificarInteraccion() {
    if (this._alInteractuar) {
      this._alInteractuar();
    }
  }

  _accionesDeTecla(code) {
    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        return ['izquierda'];
      case 'ArrowRight':
      case 'KeyD':
        return ['derecha'];
      case 'ArrowUp':
      case 'KeyW':
        return ['arriba', 'saltar'];
      case 'ArrowDown':
      case 'KeyS':
        return ['abajo'];
      case 'Space':
        return ['saltar'];
      case 'KeyJ':
      case 'KeyZ':
        return ['disparar'];
      case 'Enter':
        return ['confirmar'];
      case 'Escape':
      case 'KeyP':
        return ['pausa'];
      default:
        return [];
    }
  }

  _enKeyDown(e) {
    this._notificarInteraccion();

    if (e.code === 'KeyM' && !e.repeat && this.onToggleAudio) {
      this.onToggleAudio();
      return;
    }

    const acciones = this._accionesDeTecla(e.code);
    if (acciones.length === 0) return;

    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    this._teclasActivas.add(e.code);
    this._recalcularMantenidas();
  }

  _enKeyUp(e) {
    this._teclasActivas.delete(e.code);
    this._recalcularMantenidas();
  }

  establecerTactil(idFuente, accion, activo) {
    this._notificarInteraccion();
    if (activo) {
      this._tactilesActivos.set(idFuente, accion);
    } else {
      this._tactilesActivos.delete(idFuente);
    }
    this._recalcularMantenidas();
  }

  pulsarAccion(accion, coordsCanvas = null) {
    this._notificarInteraccion();
    this.recienPresionadas[accion] = true;
    if (coordsCanvas) {
      this.toqueCanvas = coordsCanvas;
    }
  }

  _recalcularMantenidas() {
    const nuevas = {
      izquierda: false,
      derecha: false,
      arriba: false,
      abajo: false,
      saltar: false,
      disparar: false,
      confirmar: false,
      pausa: false,
    };

    for (const code of this._teclasActivas) {
      for (const accion of this._accionesDeTecla(code)) {
        nuevas[accion] = true;
      }
    }

    for (const accion of this._tactilesActivos.values()) {
      if (accion in nuevas) nuevas[accion] = true;
    }

    for (const clave of Object.keys(nuevas)) {
      if (nuevas[clave] && !this._anteriores[clave]) {
        this.recienPresionadas[clave] = true;
      }
      this.mantenidas[clave] = nuevas[clave];
      this._anteriores[clave] = nuevas[clave];
    }
  }

  limpiarFrame() {
    for (const clave of Object.keys(this.recienPresionadas)) {
      this.recienPresionadas[clave] = false;
    }
    this.toqueCanvas = null;
  }
}
