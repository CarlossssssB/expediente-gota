// Jefe final "El Lodo" con 3 fases de comportamiento progresivo

import { PALETA } from '../graficos/Paleta.js';
import { Enemigo } from './Enemigos.js';
import { Proyectil } from './Proyectil.js';

export class JefeLodo {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.ancho = 28;
    this.alto = 19;

    this.vidaMax = 15;
    this.vida = 15;
    this.fase = 1;
    this.activo = true;

    this.vx = -38;
    this.vy = 0;
    this.enSuelo = false;

    this.temporizadorAtaque = 1.4;
    this.temporizadorSalto = 2.5;
    this.flashDanio = 0;
    this.anim = 0;
  }

  recibirChorro(particulas, audio, camara, reducirMovimiento) {
    if (!this.activo) return false;
    this.vida -= 1;
    this.flashDanio = 0.1;

    particulas.emitir(
      this.x + this.ancho / 2,
      this.y + this.alto / 2,
      PALETA.gotaBrillo,
      6,
      60,
      reducirMovimiento
    );

    const faseAnterior = this.fase;
    if (this.vida <= 5) {
      this.fase = 3;
    } else if (this.vida <= 10) {
      this.fase = 2;
    }

    if (this.fase !== faseAnterior) {
      audio.cambioFaseJefe();
      camara.sacudir(4, reducirMovimiento);
      particulas.emitir(
        this.x + this.ancho / 2,
        this.y + this.alto / 2,
        PALETA.lodoToxico,
        14,
        90,
        reducirMovimiento
      );
    }

    if (this.vida <= 0) {
      this.activo = false;
      audio.limpiarEnemigo();
      camara.sacudir(5, reducirMovimiento);
      particulas.emitir(
        this.x + this.ancho / 2,
        this.y + this.alto / 2,
        PALETA.gotaBrillo,
        22,
        105,
        reducirMovimiento
      );
      return true;
    }
    return false;
  }

  actualizar(dt, mapa, jugador, proyectiles, enemigos, particulas, reducirMovimiento) {
    if (!this.activo) return;
    this.anim += dt * (3 + this.fase);
    if (this.flashDanio > 0) this.flashDanio = Math.max(0, this.flashDanio - dt);

    // Velocidad horizontal escalada por fase
    const rapidez = this.fase === 1 ? 42 : this.fase === 2 ? 62 : 86;
    if (Math.abs(this.vx) < 1) this.vx = -rapidez;
    this.vx = Math.sign(this.vx) * rapidez;

    // Gravedad
    this.vy = Math.min(280, this.vy + 560 * dt);

    // Movimiento horizontal con rebote contra las paredes de la arena
    const sigX = this.x + this.vx * dt;
    if (mapa.hayColisionRect(sigX, this.y, this.ancho, this.alto)) {
      this.vx *= -1;
    } else {
      this.x = sigX;
    }

    // Movimiento vertical
    this.y += this.vy * dt;
    this.enSuelo = false;
    if (mapa.hayColisionRect(this.x, this.y, this.ancho, this.alto)) {
      if (this.vy > 0) {
        const fila = Math.floor((this.y + this.alto) / mapa.tamTile);
        this.y = fila * mapa.tamTile - this.alto - 0.01;
        this.vy = 0;
        this.enSuelo = true;
      } else {
        this.vy = 0;
      }
    }

    // Saltos desde Fase 2
    if (this.fase >= 2 && this.enSuelo) {
      this.temporizadorSalto -= dt;
      if (this.temporizadorSalto <= 0) {
        this.vy = this.fase === 3 ? -225 : -195;
        this.temporizadorSalto = this.fase === 3 ? 1.8 : 2.6;
        particulas.emitir(
          this.x + this.ancho / 2,
          this.y + this.alto,
          PALETA.lodoBase,
          6,
          45,
          reducirMovimiento
        );
      }
    }

    // Ataques por fase
    this.temporizadorAtaque -= dt;
    if (this.temporizadorAtaque <= 0) {
      const cx = this.x + this.ancho / 2;
      const cy = this.y + 4;
      const dirHaciaJugador = jugador.x + jugador.ancho / 2 >= cx ? 1 : -1;

      if (this.fase === 1) {
        // Disparo parabólico único
        proyectiles.push(
          new Proyectil({
            x: cx,
            y: cy,
            vx: dirHaciaJugador * 95,
            vy: -135,
            gravedad: 260,
            tipo: 'lodo',
          })
        );
        this.temporizadorAtaque = 1.65;
      } else if (this.fase === 2) {
        // Disparo doble + invocación ocasional de microplástico (máximo 2 en arena)
        proyectiles.push(
          new Proyectil({ x: cx, y: cy, vx: -90, vy: -145, gravedad: 260, tipo: 'lodo' }),
          new Proyectil({ x: cx, y: cy, vx: 90, vy: -145, gravedad: 260, tipo: 'lodo' })
        );
        const activos = enemigos.filter((e) => e.activo).length;
        if (activos < 2) {
          enemigos.push(new Enemigo({ tipo: 'microplastico', x: cx - 6, y: cy - 8 }));
        }
        this.temporizadorAtaque = 1.5;
      } else {
        // Fase 3: abanico triple + cadencia rápida
        proyectiles.push(
          new Proyectil({ x: cx, y: cy, vx: -115, vy: -155, gravedad: 260, tipo: 'lodo' }),
          new Proyectil({ x: cx, y: cy, vx: dirHaciaJugador * 40, vy: -185, gravedad: 260, tipo: 'lodo' }),
          new Proyectil({ x: cx, y: cy, vx: 115, vy: -155, gravedad: 260, tipo: 'lodo' })
        );
        this.temporizadorAtaque = 1.15;
      }
    }
  }

  dibujar(ctx, camX, camY, sprites) {
    if (!this.activo) return;
    const drawX = Math.round(this.x - camX);
    const drawY = Math.round(this.y - camY + Math.sin(this.anim) * 1.2);

    ctx.save();
    if (this.flashDanio > 0) {
      ctx.globalAlpha = 0.55;
    }
    ctx.drawImage(sprites.jefeLodo, drawX, drawY);

    // Aura tóxica sutil en fases 2 y 3
    if (this.fase >= 2) {
      ctx.strokeStyle = this.fase === 3 ? '#E63946' : PALETA.lodoToxico;
      ctx.lineWidth = 1;
      ctx.strokeRect(drawX - 1, drawY - 1, this.ancho + 2, this.alto + 2);
    }
    ctx.restore();
  }
}
