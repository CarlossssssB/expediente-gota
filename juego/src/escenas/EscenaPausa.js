// Menú de Pausa superpuesto sobre la escena del nivel (soporta teclado, táctil y clic directo)

import { PALETA } from '../graficos/Paleta.js';
import { EscenaInicio } from './EscenaInicio.js';

export class EscenaPausa {
  constructor(juego, escenaNivel) {
    this.juego = juego;
    this.escenaNivel = escenaNivel;
    this.indice = 0;
  }

  _obtenerOpciones() {
    return [
      { etiqueta: 'REANUDAR MISIÓN', accion: () => this.juego.cambiarEscena(this.escenaNivel) },
      {
        etiqueta: `AUDIO: ${this.juego.audio.silenciado ? 'SILENCIADO' : 'ACTIVO'}`,
        accion: () => this.juego.alternarAudio(),
      },
      {
        etiqueta: `MOVIMIENTO: ${this.juego.reducirMovimiento ? 'REDUCIDO' : 'NORMAL'}`,
        accion: () => this.juego.alternarReducirMovimiento(),
      },
      {
        etiqueta: 'VOLVER AL MENÚ',
        accion: () => this.juego.cambiarEscena(new EscenaInicio(this.juego)),
      },
    ];
  }

  actualizar() {
    const entrada = this.juego.entrada;
    const opciones = this._obtenerOpciones();

    if (entrada.recienPresionadas.pausa) {
      this.juego.cambiarEscena(this.escenaNivel);
      return;
    }

    // Clic/toque directo sobre una opción dentro del canvas
    if (entrada.toqueCanvas) {
      const { x, y } = entrada.toqueCanvas;
      if (x >= 72 && x <= this.juego.ancho - 72) {
        for (let i = 0; i < opciones.length; i++) {
          const ySup = 57 + i * 18;
          if (y >= ySup && y <= ySup + 14) {
            this.indice = i;
            this.juego.audio.filtro();
            opciones[i].accion();
            return;
          }
        }
      }
    }

    if (entrada.recienPresionadas.arriba || entrada.recienPresionadas.izquierda) {
      this.indice = (this.indice - 1 + opciones.length) % opciones.length;
      this.juego.audio.tecleo();
    } else if (entrada.recienPresionadas.abajo || entrada.recienPresionadas.derecha) {
      this.indice = (this.indice + 1) % opciones.length;
      this.juego.audio.tecleo();
    }

    if (
      (entrada.recienPresionadas.confirmar && !entrada.toqueCanvas) ||
      entrada.recienPresionadas.disparar
    ) {
      this.juego.audio.filtro();
      opciones[this.indice].accion();
    }
  }

  dibujar(ctx) {
    this.escenaNivel.dibujar(ctx);

    const W = this.juego.ancho;
    const H = this.juego.alto;

    ctx.fillStyle = 'rgba(10, 19, 32, 0.78)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = PALETA.manila;
    ctx.fillRect(58, 28, W - 116, H - 56);
    ctx.strokeStyle = PALETA.gotaContorno;
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 28, W - 116, H - 56);

    ctx.fillStyle = PALETA.gotaContorno;
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillText('MISIÓN EN PAUSA', 108, 46);

    const opciones = this._obtenerOpciones();
    opciones.forEach((op, i) => {
      const y = 66 + i * 18;
      const activo = i === this.indice;
      if (activo) {
        ctx.fillStyle = PALETA.gotaInsignia;
        ctx.fillRect(72, y - 9, W - 144, 14);
      }
      ctx.fillStyle = PALETA.gotaContorno;
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText(`${activo ? '▶ ' : '  '}${op.etiqueta}`, 78, y);
    });

    ctx.fillStyle = '#52402A';
    ctx.font = '6px "Courier New", monospace';
    ctx.fillText('▲/▼ o TOCA: Elegir · ENTER/J: Confirmar · ESC: Volver', 62, H - 34);
  }
}
