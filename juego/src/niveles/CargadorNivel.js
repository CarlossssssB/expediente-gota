// Cargador de niveles basado en datos JSON (sin niveles escritos a mano en la lógica)

export const LISTA_NIVELES = [
  'nivel1.json',
  'nivel2.json',
  'nivel3.json',
  'jefe.json',
];

export class MapaNivel {
  constructor(datos) {
    this.id = datos.id;
    this.nombre = datos.nombre;
    this.subtitulo = datos.subtitulo;
    this.tema = datos.tema || 'tuberia';
    this.briefing = datos.briefing;
    this.tamTile = datos.tamTile || 16;

    const filas = datos.mapa;
    this.filas = filas.length;
    this.columnas = filas[0].length;
    this.anchoPx = this.columnas * this.tamTile;
    this.altoPx = this.filas * this.tamTile;

    // Grilla de tiles sólidos / peligrosos
    this.celdas = [];
    this.inicioJugador = { x: 32, y: 128 };
    this.gotasDatos = [];
    this.filtros = [];
    this.enemigos = [];
    this.spawnJefe = null;
    this.salida = null;

    for (let f = 0; f < this.filas; f++) {
      const linea = filas[f];
      const filaCeldas = [];
      for (let c = 0; c < this.columnas; c++) {
        const ch = linea[c] || '.';
        const px = c * this.tamTile;
        const py = f * this.tamTile;

        if (ch === '#' || ch === '=') {
          filaCeldas.push(ch);
        } else if (ch === '~') {
          filaCeldas.push('~');
        } else {
          filaCeldas.push('.');
          if (ch === 'P') {
            this.inicioJugador = { x: px + 2, y: py - 4 };
          } else if (ch === 'G') {
            this.gotasDatos.push({ x: px + 2, y: py + 3, ancho: 12, alto: 10, recogida: false });
          } else if (ch === 'F') {
            this.filtros.push({ x: px + 1, y: py + 6, ancho: 14, alto: 10, activado: false });
          } else if (ch === 'A') {
            this.enemigos.push({ tipo: 'aceite', x: px, y: py + 8 });
          } else if (ch === 'M') {
            this.enemigos.push({ tipo: 'microplastico', x: px + 2, y: py + 4 });
          } else if (ch === 'B') {
            this.enemigos.push({ tipo: 'bacteria', x: px + 2, y: py + 3 });
          } else if (ch === 'J') {
            this.spawnJefe = { x: px, y: py - 4 };
          } else if (ch === 'E') {
            this.salida = { x: px, y: py, ancho: 16, alto: 16 };
          }
        }
      }
      this.celdas.push(filaCeldas);
    }
  }

  obtenerTile(col, fila) {
    if (fila < 0 || fila >= this.filas || col < 0 || col >= this.columnas) {
      return '#';
    }
    return this.celdas[fila][col];
  }

  esSolidoTile(ch) {
    return ch === '#' || ch === '=';
  }

  esSolidoEnPx(px, py) {
    const col = Math.floor(px / this.tamTile);
    const fila = Math.floor(py / this.tamTile);
    return this.esSolidoTile(this.obtenerTile(col, fila));
  }

  hayColisionRect(x, y, ancho, alto) {
    const colIni = Math.floor(x / this.tamTile);
    const colFin = Math.floor((x + ancho - 0.01) / this.tamTile);
    const filaIni = Math.floor(y / this.tamTile);
    const filaFin = Math.floor((y + alto - 0.01) / this.tamTile);

    for (let f = filaIni; f <= filaFin; f++) {
      for (let c = colIni; c <= colFin; c++) {
        if (this.esSolidoTile(this.obtenerTile(c, f))) {
          return true;
        }
      }
    }
    return false;
  }

  tocaPeligroRect(x, y, ancho, alto) {
    const colIni = Math.floor((x + 2) / this.tamTile);
    const colFin = Math.floor((x + ancho - 2) / this.tamTile);
    const filaIni = Math.floor((y + 2) / this.tamTile);
    const filaFin = Math.floor((y + alto - 1) / this.tamTile);

    for (let f = filaIni; f <= filaFin; f++) {
      for (let c = colIni; c <= colFin; c++) {
        if (this.obtenerTile(c, f) === '~') {
          return true;
        }
      }
    }
    return false;
  }
}

export async function cargarNivelPorIndice(indice) {
  const archivo = LISTA_NIVELES[indice];
  const respuesta = await fetch(`./src/niveles/${archivo}`);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar el nivel ${archivo}`);
  }
  const datos = await respuesta.json();
  return new MapaNivel(datos);
}
