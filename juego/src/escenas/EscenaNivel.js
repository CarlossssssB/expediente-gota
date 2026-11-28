// Escena principal jugable: física, cámara, HUD, enemigos, filtros y jefe final

import { PALETA } from '../graficos/Paleta.js';
import { Camara } from '../motor/Camara.js';
import { Jugador } from '../entidades/Jugador.js';
import { Enemigo } from '../entidades/Enemigos.js';
import { JefeLodo } from '../entidades/JefeLodo.js';
import { SistemaParticulas } from '../entidades/Particulas.js';
import { LISTA_NIVELES } from '../niveles/CargadorNivel.js';
import { EscenaBriefing } from './EscenaBriefing.js';
import { EscenaPausa } from './EscenaPausa.js';
import { EscenaFinal } from './EscenaFinal.js';

function hayInterseccion(a, b) {
  return (
    a.x < b.x + b.ancho &&
    a.x + a.ancho > b.x &&
    a.y < b.y + b.alto &&
    a.y + a.alto > b.y
  );
}

export class EscenaNivel {
  constructor(juego, indiceNivel, mapa) {
    this.juego = juego;
    this.indiceNivel = indiceNivel;
    this.mapa = mapa;

    this.camara = new Camara(juego.ancho, juego.alto);
    this.camara.configurarLimites(mapa.anchoPx, mapa.altoPx);

    this.jugador = new Jugador(mapa.inicioJugador.x, mapa.inicioJugador.y);
    this.enemigos = mapa.enemigos.map((e) => new Enemigo(e));
    this.jefe = mapa.spawnJefe ? new JefeLodo(mapa.spawnJefe.x, mapa.spawnJefe.y) : null;
    this.proyectiles = [];
    this.particulas = new SistemaParticulas();

    this.tiempoNivel = 0;
    this.gotasNivel = 0;
    this.enemigosLimpiadosNivel = 0;
    this.animTiempo = 0;
    this.nivelCompletado = false;
    this.temporizadorVictoria = 0;
    this.mensajeFlotante = '';
    this.tiempoMensaje = 0;
  }

  entrar() {
    this.juego.estadisticas.gotasTotales += this.mapa.gotasDatos.length;
  }

  _mostrarMensaje(texto) {
    this.mensajeFlotante = texto;
    this.tiempoMensaje = 1.6;
  }

  _reiniciarTrasKODeCorazones() {
    this.jugador.vida = this.jugador.vidaMax;
    this.jugador.reaparecerEnCheckpoint();
    this._mostrarMensaje('FILTRO ACTIVADO: REINTENTANDO');

    // En la arena del jefe reiniciamos su combate para que sea justo
    if (this.jefe && this.jefe.activo) {
      this.jefe = new JefeLodo(this.mapa.spawnJefe.x, this.mapa.spawnJefe.y);
      this.enemigos = [];
      this.proyectiles = [];
    }
  }

  actualizar(dt) {
    this.animTiempo += dt;
    if (this.tiempoMensaje > 0) this.tiempoMensaje = Math.max(0, this.tiempoMensaje - dt);

    // Pausa con Esc / P / botón Pausa
    if (this.juego.entrada.recienPresionadas.pausa) {
      this.juego.cambiarEscena(new EscenaPausa(this.juego, this));
      return;
    }

    if (this.nivelCompletado) {
      this.temporizadorVictoria += dt;
      this.particulas.actualizar(dt);
      if (this.temporizadorVictoria >= 1.1) {
        this._avanzarSiguienteEscena();
      }
      return;
    }

    this.tiempoNivel += dt;

    // Actualizar jugador
    this.jugador.actualizar(
      dt,
      this.juego.entrada,
      this.mapa,
      this.proyectiles,
      this.particulas,
      this.juego.audio,
      this.juego.reducirMovimiento
    );

    // Peligro ambiental (~ lodo tóxico en tuberías)
    if (this.mapa.tocaPeligroRect(this.jugador.x, this.jugador.y, this.jugador.ancho, this.jugador.alto)) {
      this.jugador.recibirDanio(
        this.juego.audio,
        this.particulas,
        this.camara,
        this.juego.reducirMovimiento
      );
      if (this.jugador.vida <= 0) {
        this._reiniciarTrasKODeCorazones();
      } else {
        this.jugador.reaparecerEnCheckpoint();
      }
    }

    // Proyectiles (chorros del jugador y bolas de lodo del jefe)
    for (let i = this.proyectiles.length - 1; i >= 0; i--) {
      const p = this.proyectiles[i];
      p.actualizar(dt, this.mapa);
      if (!p.activo) {
        this.proyectiles.splice(i, 1);
        continue;
      }

      if (p.tipo === 'chorro') {
        // Impacto contra enemigos normales
        let impacto = false;
        for (const e of this.enemigos) {
          if (e.activo && hayInterseccion(p, e)) {
            const limpiado = e.recibirChorro(
              this.particulas,
              this.juego.audio,
              this.juego.reducirMovimiento
            );
            if (limpiado) this.enemigosLimpiadosNivel += 1;
            p.activo = false;
            impacto = true;
            break;
          }
        }
        if (impacto) continue;

        // Impacto contra jefe final "El Lodo"
        if (this.jefe && this.jefe.activo && hayInterseccion(p, this.jefe)) {
          const derrotado = this.jefe.recibirChorro(
            this.particulas,
            this.juego.audio,
            this.camara,
            this.juego.reducirMovimiento
          );
          p.activo = false;
          if (derrotado) {
            this.enemigosLimpiadosNivel += 1;
            this.proyectiles = [];
            this.enemigos = [];
            this._completarNivel();
            return;
          }
        }
      } else if (p.tipo === 'lodo') {
        if (hayInterseccion(p, this.jugador)) {
          p.activo = false;
          this.jugador.recibirDanio(
            this.juego.audio,
            this.particulas,
            this.camara,
            this.juego.reducirMovimiento
          );
          if (this.jugador.vida <= 0) {
            this._reiniciarTrasKODeCorazones();
            return;
          }
        }
      }
    }

    // Actualizar enemigos
    for (const e of this.enemigos) {
      if (!e.activo) continue;
      e.actualizar(dt, this.mapa, this.jugador);
      if (hayInterseccion(e, this.jugador)) {
        this.jugador.recibirDanio(
          this.juego.audio,
          this.particulas,
          this.camara,
          this.juego.reducirMovimiento
        );
        if (this.jugador.vida <= 0) {
          this._reiniciarTrasKODeCorazones();
          return;
        }
      }
    }

    // Actualizar Jefe Final
    if (this.jefe && this.jefe.activo) {
      this.jefe.actualizar(
        dt,
        this.mapa,
        this.jugador,
        this.proyectiles,
        this.enemigos,
        this.particulas,
        this.juego.reducirMovimiento
      );
      if (hayInterseccion(this.jefe, this.jugador)) {
        this.jugador.recibirDanio(
          this.juego.audio,
          this.particulas,
          this.camara,
          this.juego.reducirMovimiento
        );
        if (this.jugador.vida <= 0) {
          this._reiniciarTrasKODeCorazones();
          return;
        }
      }
    }

    // Gotas de datos (coleccionables)
    for (const g of this.mapa.gotasDatos) {
      if (!g.recogida && hayInterseccion(this.jugador, g)) {
        g.recogida = true;
        this.gotasNivel += 1;
        this.juego.audio.gotaDatos();
        this.particulas.emitir(
          g.x + 6,
          g.y + 5,
          PALETA.gotaInsignia,
          8,
          60,
          this.juego.reducirMovimiento
        );
      }
    }

    // Filtros (checkpoints que restauran vida/transparencia)
    for (const f of this.mapa.filtros) {
      if (!f.activado && hayInterseccion(this.jugador, f)) {
        f.activado = true;
        this.jugador.establecerPuntoControl(f.x, f.y - 10);
        this.jugador.curar(1);
        this.juego.audio.filtro();
        this._mostrarMensaje('FILTRO PURIFICADO +1 VIDA');
        this.particulas.emitir(
          f.x + 7,
          f.y + 4,
          PALETA.gotaBrillo,
          10,
          65,
          this.juego.reducirMovimiento
        );
      }
    }

    // Salida del nivel (niveles 1..3)
    if (this.mapa.salida && hayInterseccion(this.jugador, this.mapa.salida)) {
      this._completarNivel();
    }

    this.particulas.actualizar(dt);
    this.camara.actualizar(
      this.jugador.x + this.jugador.ancho / 2,
      this.jugador.y + this.jugador.alto / 2,
      dt,
      this.juego.reducirMovimiento
    );
  }

  _completarNivel() {
    if (this.nivelCompletado) return;
    this.nivelCompletado = true;
    this.temporizadorVictoria = 0;
    this.juego.audio.victoria();
    this._mostrarMensaje('¡SECTOR PURIFICADO!');

    this.juego.estadisticas.tiempoTotalSeg += this.tiempoNivel;
    this.juego.estadisticas.gotasRecolectadas += this.gotasNivel;
    this.juego.estadisticas.enemigosLimpiados += this.enemigosLimpiadosNivel;
  }

  _avanzarSiguienteEscena() {
    const siguiente = this.indiceNivel + 1;
    if (siguiente < LISTA_NIVELES.length) {
      this.juego.cambiarEscena(new EscenaBriefing(this.juego, siguiente));
    } else {
      this.juego.cambiarEscena(new EscenaFinal(this.juego));
    }
  }

  _dibujarFondo(ctx, camX) {
    const W = this.juego.ancho;
    const H = this.juego.alto;

    const paletasTema = {
      tuberia: { cielo: '#0D1B2A', tubo: '#152A3F', detalle: '#1F3B57' },
      cisterna: { cielo: '#0B2027', tubo: '#12333D', detalle: '#1B4B59' },
      planta: { cielo: '#121E26', tubo: '#1C2E38', detalle: '#2A4452' },
      jefe: { cielo: '#1E1115', tubo: '#2E1A1E', detalle: '#45262B' },
    };
    const t = paletasTema[this.mapa.tema] || paletasTema.tuberia;

    ctx.fillStyle = t.cielo;
    ctx.fillRect(0, 0, W, H);

    // Tuberías en paralaje suave al fondo
    const desfase = Math.round(camX * 0.35);
    ctx.fillStyle = t.tubo;
    for (let x = -desfase % 64; x < W; x += 64) {
      ctx.fillRect(x + 12, 0, 14, H);
      ctx.fillStyle = t.detalle;
      ctx.fillRect(x + 10, 44, 18, 6);
      ctx.fillRect(x + 10, 118, 18, 6);
      ctx.fillStyle = t.tubo;
    }
  }

  _dibujarMapa(ctx, camX, camY) {
    const tam = this.mapa.tamTile;
    const colIni = Math.max(0, Math.floor(camX / tam));
    const colFin = Math.min(this.mapa.columnas - 1, Math.ceil((camX + this.juego.ancho) / tam));
    const filaIni = Math.max(0, Math.floor(camY / tam));
    const filaFin = Math.min(this.mapa.filas - 1, Math.ceil((camY + this.juego.alto) / tam));

    for (let f = filaIni; f <= filaFin; f++) {
      for (let c = colIni; c <= colFin; c++) {
        const tile = this.mapa.celdas[f][c];
        if (tile === '.') continue;

        const px = Math.round(c * tam - camX);
        const py = Math.round(f * tam - camY);

        if (tile === '#') {
          ctx.fillStyle = PALETA.tuberiaBase;
          ctx.fillRect(px, py, tam, tam);
          ctx.fillStyle = PALETA.tuberiaBrillo;
          ctx.fillRect(px, py, tam, 2);
          ctx.fillStyle = PALETA.tuberiaSombra;
          ctx.fillRect(px, py + tam - 3, tam, 3);
          ctx.fillRect(px + 7, py + 5, 2, 6);
        } else if (tile === '=') {
          ctx.fillStyle = '#3B6282';
          ctx.fillRect(px, py, tam, 6);
          ctx.fillStyle = PALETA.gotaBrillo;
          ctx.fillRect(px, py, tam, 1);
          ctx.fillStyle = PALETA.tuberiaSombra;
          ctx.fillRect(px + 2, py + 6, 2, 4);
          ctx.fillRect(px + tam - 4, py + 6, 2, 4);
        } else if (tile === '~') {
          const ola = this.juego.reducirMovimiento
            ? 0
            : Math.round(Math.sin(this.animTiempo * 5 + c) * 1.2);
          ctx.fillStyle = '#4A3623';
          ctx.fillRect(px, py + 4 + ola, tam, tam - 4 - ola);
          ctx.fillStyle = PALETA.lodoToxico;
          ctx.fillRect(px, py + 3 + ola, tam, 2);
        }
      }
    }
  }

  _dibujarHUD(ctx) {
    const W = this.juego.ancho;
    ctx.fillStyle = 'rgba(10, 19, 32, 0.78)';
    ctx.fillRect(0, 0, W, 16);
    ctx.fillStyle = '#2C4364';
    ctx.fillRect(0, 16, W, 1);

    // 3 corazones en forma de gota
    for (let i = 0; i < this.jugador.vidaMax; i++) {
      const spriteCorazon =
        i < this.jugador.vida ? this.juego.sprites.corazonLleno : this.juego.sprites.corazonVacio;
      ctx.drawImage(spriteCorazon, 6 + i * 11, 4);
    }

    // Indicador de nivel o barra del Jefe
    if (this.jefe && this.jefe.activo) {
      const anchoBarra = 88;
      const pct = Math.max(0, this.jefe.vida / this.jefe.vidaMax);
      ctx.fillStyle = '#3B181E';
      ctx.fillRect(108, 6, anchoBarra, 6);
      ctx.fillStyle = this.jefe.fase === 3 ? '#E63946' : PALETA.lodoToxico;
      ctx.fillRect(108, 6, Math.round(anchoBarra * pct), 6);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(108, 6, anchoBarra, 6);

      ctx.fillStyle = '#FFD23F';
      ctx.font = 'bold 6px "Courier New", monospace';
      ctx.fillText(`EL LODO F${this.jefe.fase}`, 52, 11);
    } else {
      ctx.fillStyle = PALETA.gotaBrillo;
      ctx.font = 'bold 7px "Courier New", monospace';
      ctx.fillText(`M${this.indiceNivel + 1}/4`, 52, 11);
    }

    // Gotas de datos recolectadas y cronómetro
    const totalGotas = this.mapa.gotasDatos.length;
    ctx.fillStyle = PALETA.gotaInsignia;
    ctx.font = 'bold 7px "Courier New", monospace';
    ctx.fillText(`</> ${this.gotasNivel}/${totalGotas}`, 206, 11);

    ctx.fillStyle = '#EEF7FF';
    ctx.fillText(`${this.tiempoNivel.toFixed(1)}s`, W - 44, 11);

    // Aviso temporal (ej. Filtro purificado)
    if (this.tiempoMensaje > 0) {
      ctx.fillStyle = 'rgba(10, 19, 32, 0.85)';
      ctx.fillRect(72, 22, 176, 14);
      ctx.strokeStyle = PALETA.gotaBase;
      ctx.lineWidth = 1;
      ctx.strokeRect(72, 22, 176, 14);
      ctx.fillStyle = PALETA.gotaBrillo;
      ctx.font = 'bold 7px "Courier New", monospace';
      ctx.fillText(this.mensajeFlotante, 80, 31);
    }
  }

  dibujar(ctx) {
    const { x: camX, y: camY } = this.camara.obtenerDesfase(this.juego.reducirMovimiento);

    this._dibujarFondo(ctx, camX);
    this._dibujarMapa(ctx, camX, camY);

    // Filtros (checkpoints)
    for (const f of this.mapa.filtros) {
      const sprite = f.activado ? this.juego.sprites.filtroActivo : this.juego.sprites.filtroApagado;
      ctx.drawImage(sprite, Math.round(f.x - camX), Math.round(f.y - camY));
    }

    // Salida de nivel (válvula cristalina)
    if (this.mapa.salida) {
      const sx = Math.round(this.mapa.salida.x - camX);
      const sy = Math.round(this.mapa.salida.y - camY);
      ctx.fillStyle = PALETA.gotaSombra;
      ctx.fillRect(sx + 1, sy, 14, 16);
      ctx.fillStyle = PALETA.gotaBrillo;
      ctx.fillRect(sx + 4, sy + 2, 8, 12);
      ctx.strokeStyle = PALETA.gotaContorno;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 1, sy, 14, 16);
    }

    // Gotas de datos (</>)
    const frameGota = Math.floor(this.animTiempo * 5) % 2;
    for (const g of this.mapa.gotasDatos) {
      if (g.recogida) continue;
      const flot = this.juego.reducirMovimiento
        ? 0
        : Math.round(Math.sin(this.animTiempo * 5 + g.x) * 1.5);
      ctx.drawImage(
        this.juego.sprites.gotaDatos[frameGota],
        Math.round(g.x - camX),
        Math.round(g.y - camY + flot)
      );
    }

    // Enemigos, jefe, jugador, proyectiles y partículas
    for (const e of this.enemigos) {
      if (e.activo) e.dibujar(ctx, camX, camY, this.juego.sprites);
    }

    if (this.jefe && this.jefe.activo) {
      this.jefe.dibujar(ctx, camX, camY, this.juego.sprites);
    }

    this.jugador.dibujar(ctx, camX, camY, this.juego.sprites);

    for (const p of this.proyectiles) {
      p.dibujar(ctx, camX, camY, this.juego.sprites);
    }

    this.particulas.dibujar(ctx, camX, camY);
    this._dibujarHUD(ctx);
  }
}
