// Enemigos contaminantes:
// 1. Mancha de aceite (patrulla plataformas sin caer por los bordes)
// 2. Microplástico (rebota constantemente por el escenario)
// 3. Bacteria (persigue al jugador cuando entra en su radio de detección)

import { PALETA } from '../graficos/Paleta.js';

export class Enemigo {
  constructor({ tipo, x, y }) {
    this.tipo = tipo;
    this.x = x;
    this.y = y;
    this.activo = true;
    this.anim = Math.random() * 4;

    if (tipo === 'aceite') {
      this.ancho = 16;
      this.alto = 8;
      this.vx = 32;
      this.vy = 0;
      this.vida = 2;
    } else if (tipo === 'microplastico') {
      this.ancho = 12;
      this.alto = 8;
      this.vx = 48;
      this.vy = -85;
      this.vida = 1;
    } else {
      // bacteria
      this.ancho = 12;
      this.alto = 9;
      this.vx = 0;
      this.vy = 0;
      this.vida = 2;
    }

    this.flashDanio = 0;
  }

  recibirChorro(particulas, audio, reducirMovimiento) {
    this.vida -= 1;
    this.flashDanio = 0.1;
    if (this.vida <= 0) {
      this.activo = false;
      audio.limpiarEnemigo();
      particulas.emitir(
        this.x + this.ancho / 2,
        this.y + this.alto / 2,
        PALETA.gotaBrillo,
        10,
        75,
        reducirMovimiento
      );
      return true; // enemigo limpiado
    }
    particulas.emitir(
      this.x + this.ancho / 2,
      this.y + this.alto / 2,
      '#FFFFFF',
      4,
      45,
      reducirMovimiento
    );
    return false;
  }

  actualizar(dt, mapa, jugador) {
    this.anim += dt * 6;
    if (this.flashDanio > 0) this.flashDanio = Math.max(0, this.flashDanio - dt);

    if (this.tipo === 'aceite') {
      this._actualizarAceite(dt, mapa);
    } else if (this.tipo === 'microplastico') {
      this._actualizarMicroplastico(dt, mapa);
    } else if (this.tipo === 'bacteria') {
      this._actualizarBacteria(dt, mapa, jugador);
    }
  }

  _actualizarAceite(dt, mapa) {
    // Gravedad ligera para mantenerse pegado a la plataforma
    this.vy = Math.min(240, this.vy + 500 * dt);
    this.y += this.vy * dt;
    if (mapa.hayColisionRect(this.x, this.y, this.ancho, this.alto)) {
      const fila = Math.floor((this.y + this.alto) / mapa.tamTile);
      this.y = fila * mapa.tamTile - this.alto - 0.01;
      this.vy = 0;
    }

    const sigX = this.x + this.vx * dt;
    // Detecta pared al frente o precipicio para dar media vuelta
    const tocaPared = mapa.hayColisionRect(sigX, this.y, this.ancho, this.alto);
    const puntoSensorX = this.vx > 0 ? sigX + this.ancho + 2 : sigX - 2;
    const haySueloAdelante = mapa.esSolidoEnPx(puntoSensorX, this.y + this.alto + 3);

    if (tocaPared || !haySueloAdelante) {
      this.vx *= -1;
    } else {
      this.x = sigX;
    }
  }

  _actualizarMicroplastico(dt, mapa) {
    this.vy = Math.min(220, this.vy + 340 * dt);

    // Movimiento X con rebote en paredes
    const sigX = this.x + this.vx * dt;
    if (mapa.hayColisionRect(sigX, this.y, this.ancho, this.alto) || sigX < 0 || sigX + this.ancho > mapa.anchoPx) {
      this.vx *= -1;
    } else {
      this.x = sigX;
    }

    // Movimiento Y con rebote constante
    const sigY = this.y + this.vy * dt;
    if (mapa.hayColisionRect(this.x, sigY, this.ancho, this.alto)) {
      if (this.vy > 0) {
        const fila = Math.floor((sigY + this.alto) / mapa.tamTile);
        this.y = fila * mapa.tamTile - this.alto - 0.01;
        this.vy = -125;
      } else {
        this.vy = 40;
      }
    } else {
      this.y = sigY;
    }
  }

  _actualizarBacteria(dt, mapa, jugador) {
    const cx = this.x + this.ancho / 2;
    const cy = this.y + this.alto / 2;
    const jx = jugador.x + jugador.ancho / 2;
    const jy = jugador.y + jugador.alto / 2;

    const dx = jx - cx;
    const dy = jy - cy;
    const dist = Math.hypot(dx, dy);

    if (dist < 130 && dist > 1) {
      const rapidez = 44;
      this.vx = (dx / dist) * rapidez;
      this.vy = (dy / dist) * rapidez;
    } else {
      // Flotación suave en espera
      this.vx = Math.sin(this.anim * 0.5) * 14;
      this.vy = Math.cos(this.anim * 0.7) * 10;
    }

    const sigX = this.x + this.vx * dt;
    if (!mapa.hayColisionRect(sigX, this.y, this.ancho, this.alto)) {
      this.x = Math.max(0, Math.min(mapa.anchoPx - this.ancho, sigX));
    }

    const sigY = this.y + this.vy * dt;
    if (!mapa.hayColisionRect(this.x, sigY, this.ancho, this.alto)) {
      this.y = Math.max(0, Math.min(mapa.altoPx - this.alto, sigY));
    }
  }

  dibujar(ctx, camX, camY, sprites) {
    const frames = sprites.enemigos[this.tipo];
    const frame = frames[Math.floor(this.anim) % frames.length];
    const drawX = Math.round(this.x - camX);
    const drawY = Math.round(this.y - camY);

    ctx.save();
    if (this.flashDanio > 0) {
      ctx.globalAlpha = 0.6;
    }
    if (this.vx < 0) {
      ctx.translate(drawX + frame.width, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(frame, 0, 0);
    } else {
      ctx.drawImage(frame, drawX, drawY);
    }
    ctx.restore();
  }
}
