// Sistema ligero de partículas pixel-art (respeta la opción de reducir movimiento)

export class SistemaParticulas {
  constructor() {
    this.lista = [];
  }

  emitir(x, y, color, cantidad = 6, velocidad = 55, reducirMovimiento = false) {
    const total = reducirMovimiento ? Math.min(2, cantidad) : cantidad;
    for (let i = 0; i < total; i++) {
      const ang = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.6;
      const spd = velocidad * (0.4 + Math.random() * 0.7);
      this.lista.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        vida: 0.25 + Math.random() * 0.25,
        vidaMax: 0.5,
        tam: Math.random() > 0.5 ? 2 : 1,
        color,
      });
    }
  }

  actualizar(dt) {
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const p = this.lista[i];
      p.vida -= dt;
      if (p.vida <= 0) {
        this.lista.splice(i, 1);
        continue;
      }
      p.vy += 120 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  dibujar(ctx, camX, camY) {
    for (const p of this.lista) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), p.tam, p.tam);
    }
  }
}
