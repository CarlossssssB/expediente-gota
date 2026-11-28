// Proyectiles: chorro purificador del jugador y bolas de lodo del jefe

export class Proyectil {
  constructor({ x, y, vx, vy = 0, gravedad = 0, tipo = 'chorro' }) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.gravedad = gravedad;
    this.tipo = tipo; // 'chorro' | 'lodo'
    this.ancho = tipo === 'chorro' ? 10 : 8;
    this.alto = tipo === 'chorro' ? 5 : 6;
    this.activo = true;
    this.tiempoVida = tipo === 'chorro' ? 0.65 : 3.0;
  }

  actualizar(dt, mapa) {
    this.tiempoVida -= dt;
    if (this.tiempoVida <= 0) {
      this.activo = false;
      return;
    }

    this.vy += this.gravedad * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Colisión contra tiles sólidos del nivel
    if (mapa.hayColisionRect(this.x, this.y, this.ancho, this.alto)) {
      this.activo = false;
    }
  }

  dibujar(ctx, camX, camY, sprites) {
    const sprite = this.tipo === 'chorro' ? sprites.chorro : sprites.proyectilLodo;
    const dx = Math.round(this.x - camX);
    const dy = Math.round(this.y - camY);

    ctx.save();
    if (this.vx < 0 && this.tipo === 'chorro') {
      ctx.translate(dx + this.ancho, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(sprite, 0, 0);
    } else {
      ctx.drawImage(sprite, dx, dy);
    }
    ctx.restore();
  }
}
