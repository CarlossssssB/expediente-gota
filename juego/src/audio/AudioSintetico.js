// Sintetizador de efectos de sonido con Web Audio API (sin archivos externos)
// Se desbloquea únicamente después de la primera interacción del usuario.

export class AudioSintetico {
  constructor() {
    this.ctx = null;
    this.silenciado = false;
    this.desbloqueado = false;
  }

  establecerSilencio(valor) {
    this.silenciado = Boolean(valor);
  }

  desbloquear() {
    if (this.desbloqueado) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.desbloqueado = true;
    } catch (error) {
      this.desbloqueado = false;
    }
  }

  _puedeSonar() {
    return this.desbloqueado && this.ctx && !this.silenciado;
  }

  _tono(tipo, freqInicio, freqFin, duracion, volumen = 0.12, retardo = 0) {
    if (!this._puedeSonar()) return;
    const ahora = this.ctx.currentTime + retardo;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(freqInicio, ahora);
    if (freqFin !== freqInicio) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFin), ahora + duracion);
    }

    gain.gain.setValueAtTime(volumen, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + duracion);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(ahora);
    osc.stop(ahora + duracion + 0.01);
  }

  salto() {
    this._tono('square', 260, 520, 0.11, 0.08);
  }

  dobleSalto() {
    this._tono('triangle', 420, 780, 0.13, 0.1);
  }

  chorro() {
    this._tono('sine', 680, 240, 0.09, 0.09);
  }

  limpiarEnemigo() {
    this._tono('triangle', 440, 880, 0.12, 0.11);
    this._tono('sine', 880, 1180, 0.09, 0.08, 0.05);
  }

  gotaDatos() {
    this._tono('square', 660, 880, 0.07, 0.07);
    this._tono('square', 880, 1320, 0.11, 0.08, 0.06);
  }

  filtro() {
    this._tono('triangle', 392, 523, 0.1, 0.1);
    this._tono('triangle', 523, 784, 0.15, 0.11, 0.09);
  }

  danio() {
    this._tono('sawtooth', 210, 75, 0.22, 0.12);
  }

  tecleo() {
    this._tono('square', 520, 480, 0.025, 0.03);
  }

  sello() {
    this._tono('sawtooth', 160, 65, 0.14, 0.13);
    this._tono('triangle', 120, 55, 0.16, 0.11, 0.02);
  }

  cambioFaseJefe() {
    this._tono('sawtooth', 180, 340, 0.18, 0.11);
    this._tono('sawtooth', 340, 140, 0.24, 0.11, 0.15);
  }

  victoria() {
    const notas = [523.25, 659.25, 783.99, 1046.5];
    notas.forEach((n, i) => {
      this._tono('triangle', n, n, 0.16, 0.11, i * 0.11);
    });
  }
}
