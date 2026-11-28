// Cámara 2D con seguimiento suave, límites del nivel y sacudida opcional (accesible)

export class Camara {
  constructor(anchoVista, altoVista) {
    this.anchoVista = anchoVista;
    this.altoVista = altoVista;
    this.x = 0;
    this.y = 0;
    this.anchoMundo = anchoVista;
    this.altoMundo = altoVista;
    this.sacudida = 0;
  }

  configurarLimites(anchoMundo, altoMundo) {
    this.anchoMundo = Math.max(this.anchoVista, anchoMundo);
    this.altoMundo = Math.max(this.altoVista, altoMundo);
    this.x = 0;
    this.y = 0;
  }

  sacudir(intensidad, reducirMovimiento) {
    if (reducirMovimiento) return;
    this.sacudida = Math.max(this.sacudida, intensidad);
  }

  actualizar(objetivoX, objetivoY, dt, reducirMovimiento) {
    const destinoX = objetivoX - this.anchoVista * 0.42;
    const destinoY = objetivoY - this.altoVista * 0.56;

    const factor = reducirMovimiento ? 1 : Math.min(1, dt * 8.5);
    this.x += (destinoX - this.x) * factor;
    this.y += (destinoY - this.y) * factor;

    // Mantener la cámara dentro de los bordes del nivel
    this.x = Math.max(0, Math.min(this.anchoMundo - this.anchoVista, this.x));
    this.y = Math.max(0, Math.min(this.altoMundo - this.altoVista, this.y));

    if (this.sacudida > 0) {
      this.sacudida = Math.max(0, this.sacudida - dt * 18);
    }
  }

  obtenerDesfase(reducirMovimiento) {
    if (reducirMovimiento || this.sacudida <= 0.1) {
      return {
        x: Math.round(this.x),
        y: Math.round(this.y),
      };
    }
    const ox = (Math.random() * 2 - 1) * this.sacudida;
    const oy = (Math.random() * 2 - 1) * this.sacudida;
    return {
      x: Math.round(this.x + ox),
      y: Math.round(this.y + oy),
    };
  }
}
