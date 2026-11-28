// Escena final: "MISIÓN CUMPLIDA" con sello, estadísticas, Garrafón Risueño y retorno al portafolio

import { PALETA } from '../graficos/Paleta.js';
import { cargarDatosGuardados, registrarVictoria } from '../motor/Almacenamiento.js';
import { EscenaInicio } from './EscenaInicio.js';

export class EscenaFinal {
  constructor(juego) {
    this.juego = juego;
    this.records = cargarDatosGuardados();
    this.opcion = 0; // 0: Volver al portafolio, 1: Jugar de nuevo
    this.tiempo = 0;
  }

  entrar() {
    const stats = this.juego.estadisticas;
    this.records = registrarVictoria({
      tiempoSeg: stats.tiempoTotalSeg,
      gotas: stats.gotasRecolectadas,
      totalGotas: stats.gotasTotales,
    });
    this.juego.audio.victoria();
  }

  _ejecutarAccion(indice = this.opcion) {
    if (indice === 0) {
      window.location.href = '../index.html';
    } else {
      this.juego.cambiarEscena(new EscenaInicio(this.juego));
    }
  }

  actualizar(dt) {
    this.tiempo += dt;
    const entrada = this.juego.entrada;

    // Clic o toque directo sobre los botones del expediente final
    if (entrada.toqueCanvas) {
      const { x, y } = entrada.toqueCanvas;
      if (y >= 122 && y <= 142) {
        if (x >= 26 && x <= 160) {
          this._ejecutarAccion(0);
          return;
        }
        if (x >= 170 && x <= 294) {
          this._ejecutarAccion(1);
          return;
        }
      }
    }

    if (entrada.recienPresionadas.izquierda || entrada.recienPresionadas.derecha) {
      this.opcion = this.opcion === 0 ? 1 : 0;
      this.juego.audio.tecleo();
    }

    if (
      (entrada.recienPresionadas.confirmar && !entrada.toqueCanvas) ||
      entrada.recienPresionadas.saltar ||
      entrada.recienPresionadas.disparar
    ) {
      this._ejecutarAccion();
    }
  }

  dibujar(ctx) {
    const W = this.juego.ancho;
    const H = this.juego.alto;
    const stats = this.juego.estadisticas;

    ctx.fillStyle = PALETA.fondoOscuro;
    ctx.fillRect(0, 0, W, H);

    // Expediente manila final
    ctx.fillStyle = PALETA.manila;
    ctx.fillRect(16, 12, W - 32, H - 24);
    ctx.strokeStyle = PALETA.gotaContorno;
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 12, W - 32, H - 24);

    // Sello verde de MISIÓN CUMPLIDA
    ctx.save();
    ctx.translate(W - 68, 34);
    ctx.rotate(-0.1);
    ctx.strokeStyle = PALETA.selloVerde;
    ctx.lineWidth = 2;
    ctx.strokeRect(-42, -10, 84, 20);
    ctx.fillStyle = PALETA.selloVerde;
    ctx.font = 'bold 8px "Courier New", monospace';
    ctx.fillText('MISIÓN CUMPLIDA', -38, 3);
    ctx.restore();

    ctx.fillStyle = PALETA.gotaContorno;
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText('AGUA 100% PURIFICADA', 24, 34);

    // Garrafón Rosa risueño y Agente Gota
    const salto = this.juego.reducirMovimiento
      ? 0
      : Math.round(Math.abs(Math.sin(this.tiempo * 4)) * -3);
    ctx.drawImage(this.juego.sprites.garrafon.risueno, 24, 46 + salto, 45, 48);
    ctx.drawImage(this.juego.sprites.jugador.limpia.idle, 74, 54 - salto, 32, 38);

    // Bloque de estadísticas
    ctx.fillStyle = PALETA.textoExpediente;
    ctx.font = 'bold 8px "Courier New", monospace';
    ctx.fillText(`TIEMPO TOTAL: ${stats.tiempoTotalSeg.toFixed(1)} s`, 118, 58);
    ctx.fillText(
      `GOTAS DE DATOS </ >: ${stats.gotasRecolectadas} / ${stats.gotasTotales}`,
      118,
      72
    );
    ctx.fillText(`ENEMIGOS LIMPIADOS: ${stats.enemigosLimpiados}`, 118, 86);

    ctx.fillStyle = '#52402A';
    ctx.font = '7px "Courier New", monospace';
    const mejorT =
      this.records.mejorTiempoSeg !== null ? `${this.records.mejorTiempoSeg.toFixed(1)} s` : '--';
    ctx.fillText(`MEJOR TIEMPO: ${mejorT}  |  RÉCORD GOTAS: ${this.records.mejorGotas}`, 118, 102);

    // Botones finales
    const botones = [
      { x: 26, y: 122, w: 134, texto: 'VOLVER AL PORTAFOLIO' },
      { x: 170, y: 122, w: 124, texto: 'JUGAR DE NUEVO' },
    ];

    botones.forEach((b, idx) => {
      const activo = idx === this.opcion;
      ctx.fillStyle = activo ? PALETA.gotaInsignia : '#D6C08E';
      ctx.fillRect(b.x, b.y, b.w, 20);
      ctx.strokeStyle = PALETA.gotaContorno;
      ctx.lineWidth = activo ? 2 : 1;
      ctx.strokeRect(b.x, b.y, b.w, 20);
      ctx.fillStyle = PALETA.gotaContorno;
      ctx.font = 'bold 7px "Courier New", monospace';
      ctx.fillText(`${activo ? '▶ ' : ''}${b.texto}`, b.x + 8, b.y + 13);
    });

    ctx.fillStyle = '#52402A';
    ctx.font = '6px "Courier New", monospace';
    ctx.fillText('◀/▶: Elegir · ENTER/TOCAR BOTÓN: Confirmar', 68, H - 18);
  }
}
