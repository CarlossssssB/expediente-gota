// Escena de inicio: portada táctica de Código Gota con "PRESIONA START"

import { PALETA } from '../graficos/Paleta.js';
import { cargarDatosGuardados } from '../motor/Almacenamiento.js';
import { EscenaBriefing } from './EscenaBriefing.js';

export class EscenaInicio {
  constructor(juego) {
    this.juego = juego;
    this.tiempo = 0;
    this.datosGuardados = cargarDatosGuardados();
    this._iniciando = false;
  }

  entrar() {
    this.datosGuardados = cargarDatosGuardados();
    this._iniciando = false;
    this.juego.reiniciarCampana();
  }

  actualizar(dt) {
    this.tiempo += dt;

    if (
      !this._iniciando &&
      (this.juego.entrada.recienPresionadas.confirmar ||
        this.juego.entrada.recienPresionadas.saltar ||
        this.juego.entrada.recienPresionadas.disparar)
    ) {
      this._iniciando = true;
      this.juego.audio.sello();
      this.juego.cambiarEscena(new EscenaBriefing(this.juego, 0));
    }
  }

  dibujar(ctx) {
    const W = this.juego.ancho;
    const H = this.juego.alto;

    // Fondo táctico con curvas topográficas sutiles
    ctx.fillStyle = PALETA.fondoOscuro;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(34, 195, 236, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.55, 45 + i * 32, 24 + i * 17, 0.15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Tarjeta estilo expediente manila en la cabecera
    ctx.fillStyle = PALETA.manila;
    ctx.fillRect(18, 10, W - 36, 52);
    ctx.fillStyle = PALETA.manilaOscuro;
    ctx.fillRect(18, 10, 62, 7);
    ctx.strokeStyle = PALETA.gotaContorno;
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 10, W - 36, 52);

    ctx.fillStyle = PALETA.textoExpediente;
    ctx.font = 'bold 7px "Courier New", monospace';
    ctx.fillText('CÓDIGO GOTA // EXP. 04', 24, 24);

    ctx.fillStyle = PALETA.gotaContorno;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('OPERACIÓN CRISTALINA', 24, 41);

    ctx.fillStyle = '#4B3A26';
    ctx.font = 'bold 7px "Courier New", monospace';
    ctx.fillText('Infiltración hidráulica · Plataformas 2D', 24, 54);

    // Sello rojo inclinado
    ctx.save();
    ctx.translate(W - 56, 28);
    ctx.rotate(-0.14);
    ctx.strokeStyle = PALETA.selloRojo;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-24, -7, 48, 14);
    ctx.fillStyle = PALETA.selloRojo;
    ctx.font = 'bold 6px "Courier New", monospace';
    ctx.fillText('CLASIFICADO', -21, 2);
    ctx.restore();

    // Personajes en pixel art: Agente Gota y Garrafón Rosa
    const flotar = this.juego.reducirMovimiento ? 0 : Math.round(Math.sin(this.tiempo * 3.2) * 2);
    const spriteGota = this.juego.sprites.jugador.limpia.idle;
    const spriteGarrafon = this.juego.sprites.garrafon.feliz;

    ctx.drawImage(spriteGota, 54, 76 + flotar, 36, 44);
    ctx.drawImage(spriteGarrafon, W - 104, 72 - flotar, 45, 48);

    // Botón / texto parpadeante "PRESIONA START"
    const mostrarStart =
      this.juego.reducirMovimiento || Math.floor(this.tiempo * 2.4) % 2 === 0;
    if (mostrarStart) {
      ctx.fillStyle = PALETA.gotaInsignia;
      ctx.fillRect(102, 86, 116, 20);
      ctx.strokeStyle = PALETA.gotaContorno;
      ctx.lineWidth = 2;
      ctx.strokeRect(102, 86, 116, 20);

      ctx.fillStyle = PALETA.gotaContorno;
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText('PRESIONA START', 115, 99);
    }

    // Récords guardados
    ctx.fillStyle = '#B8D4EA';
    ctx.font = '7px "Courier New", monospace';
    const mejorT =
      this.datosGuardados.mejorTiempoSeg !== null
        ? `${this.datosGuardados.mejorTiempoSeg.toFixed(1)}s`
        : '--';
    const mejorG = `${this.datosGuardados.mejorGotas || 0}`;
    ctx.fillText(`RÉCORD: ${mejorT}  |  GOTAS </ >: ${mejorG}`, 84, 128);

    // Pie con controles rápidos
    ctx.fillStyle = 'rgba(10, 19, 32, 0.85)';
    ctx.fillRect(10, H - 30, W - 20, 22);
    ctx.strokeStyle = '#2C4364';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, H - 30, W - 20, 22);

    ctx.fillStyle = PALETA.gotaBrillo;
    ctx.font = '7px "Courier New", monospace';
    ctx.fillText('WASD/Flechas: Mover   ESPACIO: Saltar x2', 18, H - 20);
    ctx.fillText('J: Chorro   ESC: Pausa   M: Silenciar', 18, H - 11);
  }
}
