// Escena de Briefing: carpeta manila, Garrafón Rosa, máquina de escribir y sello CLASIFICADO

import { PALETA } from '../graficos/Paleta.js';
import { cargarNivelPorIndice } from '../niveles/CargadorNivel.js';
import { EscenaNivel } from './EscenaNivel.js';

export class EscenaBriefing {
  constructor(juego, indiceNivel) {
    this.juego = juego;
    this.indiceNivel = indiceNivel;
    this.mapa = null;
    this.errorCarga = null;

    this.textoCompleto = '';
    this.caracteresVisibles = 0;
    this.temporizadorTecleo = 0;
    this.tiempoSello = 0;
    this.selloSonado = false;
    this.cargando = true;
  }

  async entrar() {
    try {
      this.mapa = await cargarNivelPorIndice(this.indiceNivel);
      this.textoCompleto = this.mapa.briefing.lineas.join('\n\n');
      if (this.juego.reducirMovimiento) {
        this.caracteresVisibles = this.textoCompleto.length;
      }
      this.cargando = false;
    } catch (err) {
      this.errorCarga = 'Error al cargar el expediente del nivel.';
      this.cargando = false;
    }
  }

  actualizar(dt) {
    if (this.cargando || this.errorCarga) return;

    // Animación de sello
    if (!this.selloSonado && this.tiempoSello > 0.25) {
      this.selloSonado = true;
      this.juego.audio.sello();
    }
    this.tiempoSello += dt;

    // Máquina de escribir
    if (this.caracteresVisibles < this.textoCompleto.length) {
      this.temporizadorTecleo += dt;
      if (this.temporizadorTecleo >= 0.022) {
        this.temporizadorTecleo = 0;
        this.caracteresVisibles += 1;
        if (this.caracteresVisibles % 3 === 0) {
          this.juego.audio.tecleo();
        }
      }
    }

    const pulsoContinuar =
      this.juego.entrada.recienPresionadas.confirmar ||
      this.juego.entrada.recienPresionadas.saltar ||
      this.juego.entrada.recienPresionadas.disparar;

    if (pulsoContinuar) {
      if (this.caracteresVisibles < this.textoCompleto.length) {
        // Primer toque acelera y muestra todo el informe
        this.caracteresVisibles = this.textoCompleto.length;
      } else {
        this.juego.audio.filtro();
        this.juego.cambiarEscena(new EscenaNivel(this.juego, this.indiceNivel, this.mapa));
      }
    }
  }

  _envolverTexto(ctx, texto, maxAncho) {
    const parrafos = texto.split('\n');
    const resultado = [];

    for (const parrafo of parrafos) {
      if (parrafo === '') {
        resultado.push('');
        continue;
      }
      const palabras = parrafo.split(' ');
      let linea = '';
      for (const palabra of palabras) {
        const prueba = linea ? `${linea} ${palabra}` : palabra;
        if (ctx.measureText(prueba).width > maxAncho) {
          if (linea) resultado.push(linea);
          linea = palabra;
        } else {
          linea = prueba;
        }
      }
      if (linea) resultado.push(linea);
    }
    return resultado;
  }

  dibujar(ctx) {
    const W = this.juego.ancho;
    const H = this.juego.alto;

    // Fondo escritorio oscuro
    ctx.fillStyle = '#0F1824';
    ctx.fillRect(0, 0, W, H);

    // Pestaña superior de carpeta manila
    ctx.fillStyle = PALETA.manilaOscuro;
    ctx.fillRect(16, 6, 88, 12);
    ctx.fillStyle = PALETA.manila;
    ctx.fillRect(14, 14, W - 28, H - 24);
    ctx.strokeStyle = PALETA.gotaContorno;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, W - 28, H - 24);

    // Líneas de libreta dentro del expediente
    ctx.fillStyle = PALETA.manilaLinea;
    for (let y = 42; y < H - 18; y += 12) {
      ctx.fillRect(22, y, W - 44, 1);
    }

    if (this.cargando) {
      ctx.fillStyle = PALETA.textoExpediente;
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText('DESCLASIFICANDO EXPEDIENTE...', 70, 95);
      return;
    }

    if (this.errorCarga) {
      ctx.fillStyle = PALETA.selloRojo;
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText(this.errorCarga, 32, 95);
      return;
    }

    // Encabezado del nivel
    ctx.fillStyle = PALETA.textoExpediente;
    ctx.font = 'bold 6px "Courier New", monospace';
    ctx.fillText(`EXP. 04 // ${this.mapa.subtitulo.toUpperCase()}`, 22, 13);

    ctx.fillStyle = PALETA.gotaContorno;
    ctx.font = 'bold 9px "Courier New", monospace';
    ctx.fillText(this.mapa.nombre, 24, 31);

    // Retrato Polaroid del Garrafón Rosa a la izquierda
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(22, 42, 56, 68);
    ctx.strokeStyle = '#8F7A52';
    ctx.lineWidth = 1;
    ctx.strokeRect(22, 42, 56, 68);
    ctx.fillStyle = '#1E2D40';
    ctx.fillRect(26, 46, 48, 52);

    const expr = this.mapa.briefing.expresion || 'feliz';
    const spriteGarrafon = this.juego.sprites.garrafon[expr] || this.juego.sprites.garrafon.feliz;
    ctx.drawImage(spriteGarrafon, 29, 49, 42, 45);

    ctx.fillStyle = PALETA.textoExpediente;
    ctx.font = 'bold 6px "Courier New", monospace';
    ctx.fillText('GARRAFÓN', 32, 106);

    // Texto de misión en máquina de escribir a la derecha
    ctx.fillStyle = PALETA.textoExpediente;
    ctx.font = '7px "Courier New", monospace';
    const textoActual = this.textoCompleto.slice(0, this.caracteresVisibles);
    const lineas = this._envolverTexto(ctx, textoActual, W - 114);
    lineas.slice(0, 9).forEach((l, idx) => {
      ctx.fillText(l, 88, 52 + idx * 10);
    });

    // Sello rojo "CLASIFICADO"
    const escalaSello =
      this.juego.reducirMovimiento || this.tiempoSello > 0.32
        ? 1
        : 1.5 - this.tiempoSello * 1.5;

    ctx.save();
    ctx.translate(50, 132);
    ctx.rotate(-0.18);
    ctx.scale(escalaSello, escalaSello);
    ctx.strokeStyle = PALETA.selloRojo;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-26, -8, 52, 16);
    ctx.fillStyle = PALETA.selloRojo;
    ctx.font = 'bold 7px "Courier New", monospace';
    ctx.fillText('CLASIFICADO', -23, 2);
    ctx.restore();

    // Indicador para iniciar misión
    const listo = this.caracteresVisibles >= this.textoCompleto.length;
    ctx.fillStyle = listo ? PALETA.gotaContorno : '#6E5A3E';
    ctx.font = 'bold 7px "Courier New", monospace';
    const aviso = listo
      ? '▶ PULSA ENTER / ESPACIO / TOCA PARA DESPLEGAR'
      : 'PULSA PARA COMPLETAR INFORME...';
    ctx.fillText(aviso, 86, H - 20);
  }
}
