// Agente Gota: correr, saltar, doble salto, chorro limpiador, 3 corazones y turbidez dinámica

import { PALETA } from '../graficos/Paleta.js';
import { Proyectil } from './Proyectil.js';

export class Jugador {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.ancho = 12;
    this.alto = 19;

    this.vx = 0;
    this.vy = 0;
    this.direccion = 1; // 1 derecha, -1 izquierda

    this.enSuelo = false;
    this.coyoteTiempo = 0;
    this.bufferSalto = 0;
    this.dobleSaltoDisponible = true;

    this.vidaMax = 3;
    this.vida = 3;
    this.invulnerable = 0;

    this.cadenciaChorro = 0;
    this.tiempoAnimDisparo = 0;
    this.tiempoAnimCaminar = 0;

    this.puntoControl = { x, y };
  }

  establecerPuntoControl(x, y) {
    this.puntoControl = { x, y };
  }

  curar(cantidad = 1) {
    this.vida = Math.min(this.vidaMax, this.vida + cantidad);
  }

  recibirDanio(audio, particulas, camara, reducirMovimiento) {
    if (this.invulnerable > 0 || this.vida <= 0) return false;
    this.vida = Math.max(0, this.vida - 1);
    this.invulnerable = 1.3;
    this.vy = -140;
    audio.danio();
    camara.sacudir(3.5, reducirMovimiento);
    particulas.emitir(
      this.x + this.ancho / 2,
      this.y + this.alto / 2,
      PALETA.lodoBase,
      10,
      70,
      reducirMovimiento
    );
    return true;
  }

  reaparecerEnCheckpoint() {
    this.x = this.puntoControl.x;
    this.y = this.puntoControl.y;
    this.vx = 0;
    this.vy = 0;
    this.invulnerable = 1.2;
  }

  actualizar(dt, entrada, mapa, proyectiles, particulas, audio, reducirMovimiento) {
    // Movimiento horizontal
    const velMax = 104;
    let dirX = 0;
    if (entrada.mantenidas.izquierda) dirX -= 1;
    if (entrada.mantenidas.derecha) dirX += 1;

    if (dirX !== 0) {
      this.direccion = dirX;
      this.vx = dirX * velMax;
      this.tiempoAnimCaminar += dt * 10;
    } else {
      this.vx *= Math.pow(0.001, dt);
      if (Math.abs(this.vx) < 4) this.vx = 0;
      this.tiempoAnimCaminar = 0;
    }

    // Coyote time & jump buffer para saltos responsivos
    if (this.enSuelo) {
      this.coyoteTiempo = 0.09;
      this.dobleSaltoDisponible = true;
    } else {
      this.coyoteTiempo = Math.max(0, this.coyoteTiempo - dt);
    }

    if (entrada.recienPresionadas.saltar) {
      this.bufferSalto = 0.1;
    } else {
      this.bufferSalto = Math.max(0, this.bufferSalto - dt);
    }

    // Salto normal o doble salto
    if (this.bufferSalto > 0) {
      if (this.coyoteTiempo > 0) {
        this.vy = -225;
        this.enSuelo = false;
        this.coyoteTiempo = 0;
        this.bufferSalto = 0;
        audio.salto();
        particulas.emitir(
          this.x + this.ancho / 2,
          this.y + this.alto,
          PALETA.gotaBrillo,
          5,
          45,
          reducirMovimiento
        );
      } else if (this.dobleSaltoDisponible) {
        this.vy = -205;
        this.dobleSaltoDisponible = false;
        this.bufferSalto = 0;
        audio.dobleSalto();
        particulas.emitir(
          this.x + this.ancho / 2,
          this.y + this.alto,
          '#FFFFFF',
          7,
          55,
          reducirMovimiento
        );
      }
    }

    // Disparo de chorro limpiador
    this.cadenciaChorro = Math.max(0, this.cadenciaChorro - dt);
    this.tiempoAnimDisparo = Math.max(0, this.tiempoAnimDisparo - dt);

    if (
      (entrada.recienPresionadas.disparar || entrada.mantenidas.disparar) &&
      this.cadenciaChorro <= 0
    ) {
      this.cadenciaChorro = 0.24;
      this.tiempoAnimDisparo = 0.14;
      const salidaX = this.direccion > 0 ? this.x + this.ancho + 1 : this.x - 10;
      const salidaY = this.y + 9;
      proyectiles.push(
        new Proyectil({
          x: salidaX,
          y: salidaY,
          vx: this.direccion * 225,
          tipo: 'chorro',
        })
      );
      audio.chorro();
    }

    // Gravedad
    this.vy = Math.min(310, this.vy + 620 * dt);

    // Resolver eje X
    this.x += this.vx * dt;
    if (this.x < 0) this.x = 0;
    if (this.x + this.ancho > mapa.anchoPx) this.x = mapa.anchoPx - this.ancho;

    if (mapa.hayColisionRect(this.x, this.y, this.ancho, this.alto)) {
      if (this.vx > 0) {
        const col = Math.floor((this.x + this.ancho) / mapa.tamTile);
        this.x = col * mapa.tamTile - this.ancho - 0.01;
      } else if (this.vx < 0) {
        const col = Math.floor(this.x / mapa.tamTile);
        this.x = (col + 1) * mapa.tamTile + 0.01;
      }
      this.vx = 0;
    }

    // Resolver eje Y
    this.y += this.vy * dt;
    this.enSuelo = false;

    if (mapa.hayColisionRect(this.x, this.y, this.ancho, this.alto)) {
      if (this.vy > 0) {
        const fila = Math.floor((this.y + this.alto) / mapa.tamTile);
        this.y = fila * mapa.tamTile - this.alto - 0.01;
        this.vy = 0;
        this.enSuelo = true;
      } else if (this.vy < 0) {
        const fila = Math.floor(this.y / mapa.tamTile);
        this.y = (fila + 1) * mapa.tamTile + 0.01;
        this.vy = 0;
      }
    }

    if (this.invulnerable > 0) {
      this.invulnerable = Math.max(0, this.invulnerable - dt);
    }
  }

  _obtenerEstadoTurbidez() {
    if (this.vida >= 3) return 'limpia';
    if (this.vida === 2) return 'media';
    return 'turbia';
  }

  dibujar(ctx, camX, camY, sprites) {
    // Parpadeo breve mientras dura la invulnerabilidad
    if (this.invulnerable > 0 && Math.floor(this.invulnerable * 16) % 2 === 0) {
      return;
    }

    const turbidez = this._obtenerEstadoTurbidez();
    let pose = 'idle';
    if (this.tiempoAnimDisparo > 0) {
      pose = 'disparar';
    } else if (!this.enSuelo) {
      pose = 'saltar';
    } else if (Math.abs(this.vx) > 8) {
      pose = Math.floor(this.tiempoAnimCaminar) % 2 === 0 ? 'correr1' : 'correr2';
    }

    const sprite = sprites.jugador[turbidez][pose];
    // El sprite mide 18x22 y la hitbox 12x19, lo centramos en la base
    const drawX = Math.round(this.x - 3 - camX);
    const drawY = Math.round(this.y - 3 - camY);

    ctx.save();
    if (this.direccion < 0) {
      ctx.translate(drawX + 18, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(sprite, 0, 0);
    } else {
      ctx.drawImage(sprite, drawX, drawY);
    }
    ctx.restore();
  }
}
