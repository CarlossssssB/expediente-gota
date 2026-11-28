// Generador de sprites pixel art 100% originales mediante matrices en código

import { PALETA } from './Paleta.js';

/**
 * Crea un lienzo offscreen a partir de una matriz de cadenas y un diccionario de colores.
 */
function crearSpriteDesdeMatriz(filas, mapaColores) {
  const alto = filas.length;
  const ancho = filas[0].length;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < alto; y++) {
    const fila = filas[y];
    for (let x = 0; x < ancho; x++) {
      const ch = fila[x];
      if (ch === '.' || ch === ' ') continue;
      const color = mapaColores[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return lienzo;
}

/**
 * Construye los sprites de Agente Gota (18x22) según estado de transparencia y pose.
 * Características fieles: cian #22C3EC, brillo #6FF0FF, sombra #1287C4, contorno #0A1320,
 * lentes oscuros, auricular con cable en espiral, mejillas rosas e insignia amarilla </> (#FFD23F).
 */
function construirAgenteGota(nivelTurbidez, pose) {
  let base = PALETA.gotaBase;
  let brillo = PALETA.gotaBrillo;
  let sombra = PALETA.gotaSombra;

  if (nivelTurbidez === 'media') {
    base = PALETA.gotaMediaBase;
    brillo = PALETA.gotaMediaBrillo;
    sombra = PALETA.gotaMediaSombra;
  } else if (nivelTurbidez === 'turbia') {
    base = PALETA.gotaTurbiaBase;
    brillo = PALETA.gotaTurbiaBrillo;
    sombra = PALETA.gotaTurbiaSombra;
  }

  const colores = {
    O: PALETA.gotaContorno,
    B: base,
    H: brillo,
    S: sombra,
    L: PALETA.gotaLentes,
    R: PALETA.gotaLentesBrillo,
    P: PALETA.gotaMejilla,
    E: PALETA.gotaAuricular,
    Y: PALETA.gotaInsignia,
    D: PALETA.gotaInsigniaSombra,
    W: '#FFFFFF',
  };

  // Cuerpo base común de 18x22 con silueta de gota, lentes, auricular con cable espiral y pin </>
  const pies = {
    idle: [
      '....OOOOOOOOOO....',
      '.....OO....OO.....',
      '.....OO....OO.....',
      '....OOO....OOO....',
    ],
    correr1: [
      '....OOOOOOOOOO....',
      '....OO......OO....',
      '...OOO......OO....',
      '............OOO...',
    ],
    correr2: [
      '....OOOOOOOOOO....',
      '.....OO....OO.....',
      '.....OO....OOO....',
      '....OOO...........',
    ],
    saltar: [
      '....OOOOOOOOOO....',
      '...OOO......OOO...',
      '..................',
      '..................',
    ],
  }[pose] || [
    '....OOOOOOOOOO....',
    '.....OO....OO.....',
    '.....OO....OO.....',
    '....OOO....OOO....',
  ];

  // Brazo derecho extendido al disparar chorro
  const filaBrazo1 = pose === 'disparar' ? '.OBBBBBSSSSBBBBBO.' : '.OBBBBBSSSSBBBO...';
  const filaBrazo2 = pose === 'disparar' ? '.OBBYYYYDDDDBBBBB.' : '.OBBYYYYDDDDBBO...';

  const matriz = [
    '........OO........',
    '.......OBBO.......',
    '......OBHHBO......',
    '.....OBHBBBBO.....',
    '....OBHBBBBBSO....',
    '....OBBBBBBBBSO...',
    '...OBBBBBBBBBBSO..',
    '..EOBLLLLLLLLBSO..',
    '..EOBLRLBBLRLBSO..',
    '..EOBLLLLLLLLBSO..',
    '.EOOBPBBBBBBPBSO..',
    '..EOBBBBBBBBBBSO..',
    '.EOOBBBBBSSSBBBSO.',
    filaBrazo1,
    filaBrazo2,
    '..OOBBYYWWYYBBSO..',
    '..OOBBYYYYDDBBSO..',
    '...OOBBSSSSBBSOO..',
    ...pies,
  ];

  return crearSpriteDesdeMatriz(matriz, colores);
}

/**
 * Construye el sprite del Garrafón Rosa (36x46) basado en las dos referencias del usuario:
 * Tapa blanca con detalle azul, cuerpo rosa con relieve superior, ojos ovalados grandes,
 * boca sonriente, guantes blancos saludando / pulgar arriba y tenis rosas con detalles blancos.
 */
function construirGarrafonRosa(expresion = 'feliz') {
  const colores = {
    K: PALETA.garrafonContorno,
    P: PALETA.garrafonBase,
    H: PALETA.garrafonBrillo,
    S: PALETA.garrafonSombra,
    W: PALETA.garrafonTapa,
    A: PALETA.garrafonSelloAzul,
    O: PALETA.garrafonOjoBlanco,
    N: PALETA.garrafonPupila,
    M: PALETA.garrafonBoca,
    L: PALETA.garrafonLengua,
    G: PALETA.garrafonGuante,
    D: PALETA.garrafonGuanteSombra,
  };

  // Franjas exactas de 15 caracteres para ojos y boca según expresión
  let ojos1 = '.KOOOOOKOOOOOK.';
  let ojos2 = 'KOOONNNKOOONNNK';
  let ojos3 = 'KOONWNKKOONWNKK';
  let ojos4 = 'KOOONNNKOOONNNK';
  let ojos5 = '.KOOOOOKOOOOOK.';
  let boca1 = '..KWWWWWWWWWK..';
  let boca2 = '...KMMMMMMMK...';
  let boca3 = '....KLLLLLK....';

  if (expresion === 'sorprendido') {
    ojos1 = '.KOOOOOKOOOOOK.';
    ojos2 = 'KOOONNKKOONNKK.';
    ojos3 = 'KOOONWKKOONWKK.';
    ojos4 = 'KOOONNKKOONNKK.';
    ojos5 = '.KOOOOOKOOOOOK.';
    boca1 = '.....KKKKK.....';
    boca2 = '....KMMMMMK....';
    boca3 = '.....KKKKK.....';
  } else if (expresion === 'guino') {
    ojos1 = '.KOOOOOK.......';
    ojos2 = 'KOOONNNK..KKKK.';
    ojos3 = 'KOONWNKK.KSSSSK';
    ojos4 = 'KOOONNNK.......';
    ojos5 = '.KOOOOOK.......';
  } else if (expresion === 'risueno') {
    ojos1 = '...............';
    ojos2 = '.KKKKK...KKKKK.';
    ojos3 = 'KSSSSSK.KSSSSSK';
    ojos4 = '...............';
    ojos5 = '...............';
  }

  const matriz = [
    '..............KKKKKK................',
    '.............KWWWWWWK...............',
    '.............KAAWWWWK...............',
    '.............KAAWWWWK...............',
    '..............KPPPPK................',
    '............KKPHHHPPKK..............',
    '..........KKPHHHHHPPPPKK............',
    '.........KPHHHHHPPPPPPPSK...........',
    '........KPPPPPPPPPPPPPPPSK..........',
    '........KSHHHHHHHHHHHHSSSK..........',
    '..KK.KK.KPPPPPPPPPPPPPPPSK..........',
    '.KGGKGGKKPPPPPPPPPPPPPPPSK..........',
    '.KGGGGGGKPPPPPPPPPPPPPPPSK....KK....',
    '..KGGGGDKPPPPPPPPPPPPPPPSK...KGGK...',
    '...KGGDK.P' + ojos1 + 'K..KGGDK..',
    '....KPK..P' + ojos2 + 'K..KGGGK..',
    '.....KPK.P' + ojos3 + 'K.KGGGGK..',
    '......KPKP' + ojos4 + 'K.KGGGGDK.',
    '.......KKP' + ojos5 + 'KKGGGGGDDK',
    '........KPPPPPPPPPPPPPPPPSKGGGGGDK..',
    '........KP' + boca1 + 'SKPDDDDKK.',
    '........KP' + boca2 + 'SKPK......',
    '........KP' + boca3 + 'SKPK......',
    '........KPPPPPPPPPPPPPPPSK.K........',
    '........KPHPPPPPPPPPPPPSSK..........',
    '........KPPPPPPPPPPPPPPSSK..........',
    '........KPPPPPPPPPPPPPPSSK..........',
    '........KSSSSSSSSSSSSSSSSK..........',
    '.........KKKKKKKKKKKKKKKK...........',
    '...........KPPK....KPPK.............',
    '...........KPPK....KPPK.............',
    '...........KPPK....KPPK.............',
    '..........KWWWWK..KWWWWK............',
    '.........KPPPPWK..KPPPPWK...........',
    '........KPPWWPPK..KPPWWPPK..........',
    '........KPPPPPPK..KPPPPPPK..........',
    '........KWWWWWWK..KWWWWWWK..........',
    '.........KKKKKK....KKKKKK...........',
  ];

  return crearSpriteDesdeMatriz(matriz, colores);
}

/**
 * Construye todos los sprites del juego una sola vez al iniciar.
 */
export function crearBancoSprites() {
  const banco = {
    jugador: {
      limpia: {
        idle: construirAgenteGota('limpia', 'idle'),
        correr1: construirAgenteGota('limpia', 'correr1'),
        correr2: construirAgenteGota('limpia', 'correr2'),
        saltar: construirAgenteGota('limpia', 'saltar'),
        disparar: construirAgenteGota('limpia', 'disparar'),
      },
      media: {
        idle: construirAgenteGota('media', 'idle'),
        correr1: construirAgenteGota('media', 'correr1'),
        correr2: construirAgenteGota('media', 'correr2'),
        saltar: construirAgenteGota('media', 'saltar'),
        disparar: construirAgenteGota('media', 'disparar'),
      },
      turbia: {
        idle: construirAgenteGota('turbia', 'idle'),
        correr1: construirAgenteGota('turbia', 'correr1'),
        correr2: construirAgenteGota('turbia', 'correr2'),
        saltar: construirAgenteGota('turbia', 'saltar'),
        disparar: construirAgenteGota('turbia', 'disparar'),
      },
    },
    garrafon: {
      feliz: construirGarrafonRosa('feliz'),
      sorprendido: construirGarrafonRosa('sorprendido'),
      guino: construirGarrafonRosa('guino'),
      risueno: construirGarrafonRosa('risueno'),
    },
    corazonLleno: crearSpriteDesdeMatriz(
      [
        '....O....',
        '...OBO...',
        '..OHBBO..',
        '.OHBBBBO.',
        '.OBBBBBS.',
        '.OBBBBBS.',
        '..OBBBS..',
        '...OOO...',
      ],
      {
        O: PALETA.gotaContorno,
        B: PALETA.gotaBase,
        H: PALETA.gotaBrillo,
        S: PALETA.gotaSombra,
      }
    ),
    corazonVacio: crearSpriteDesdeMatriz(
      [
        '....O....',
        '...O.O...',
        '..O...O..',
        '.O.....O.',
        '.O.....O.',
        '.O.....O.',
        '..O...O..',
        '...OOO...',
      ],
      { O: '#4A5F7A' }
    ),
    gotaDatos: [
      crearSpriteDesdeMatriz(
        [
          '.....OO.....',
          '....OYYO....',
          '...OYWWYO...',
          '..OYYYYYYO..',
          '.OYYWYYWYYO.',
          '.OYWYYYYWYO.',
          '.OYYWYYWYYO.',
          '..OYYDDYYO..',
          '...OYYYYO...',
          '....OOOO....',
        ],
        {
          O: PALETA.gotaContorno,
          Y: PALETA.gotaInsignia,
          D: PALETA.gotaInsigniaSombra,
          W: '#FFFFFF',
        }
      ),
      crearSpriteDesdeMatriz(
        [
          '.....OO.....',
          '....OWWO....',
          '...OYYYYO...',
          '..OYWYYWYO..',
          '.OYYWYYWYYO.',
          '.OYYYYYYYYO.',
          '.OYYWYYWYYO.',
          '..OYDDDDYO..',
          '...OYYYYO...',
          '....OOOO....',
        ],
        {
          O: PALETA.gotaContorno,
          Y: PALETA.gotaInsignia,
          D: PALETA.gotaInsigniaSombra,
          W: '#FFFFFF',
        }
      ),
    ],
    filtroApagado: crearSpriteDesdeMatriz(
      [
        '..OOOOOOOOOO..',
        '.ORRRRRRRRRRO.',
        '.ORRRRRRRRRRO.',
        '..OOOOOOOOOO..',
        '...OSSSSSSO...',
        '...OSMMMMMSO..',
        '...OSSSSSSO...',
        '...OSSSSSSO...',
        '..OSSSSSSSSO..',
        '.OOOOOOOOOOOO.',
      ],
      {
        O: PALETA.gotaContorno,
        R: '#C93838',
        S: '#566A7E',
        M: '#344454',
      }
    ),
    filtroActivo: crearSpriteDesdeMatriz(
      [
        '..OOOOOOOOOO..',
        '.OHHHHHHHHHHO.',
        '.OBBBBBBBBBBO.',
        '..OOOOOOOOOO..',
        '...OSSSSSSO...',
        '...OSHHHHSSO..',
        '...OSSSSSSO...',
        '...OSBBBBSSO..',
        '..OSSSSSSSSO..',
        '.OOOOOOOOOOOO.',
      ],
      {
        O: PALETA.gotaContorno,
        H: PALETA.gotaBrillo,
        B: PALETA.gotaBase,
        S: '#88A4BE',
      }
    ),
    chorro: crearSpriteDesdeMatriz(
      [
        '..OOOOOO..',
        '.OHHHHHHO.',
        'OHBBBBBBBO',
        '.OSSSSSSO.',
        '..OOOOOO..',
      ],
      {
        O: PALETA.gotaContorno,
        H: '#FFFFFF',
        B: PALETA.gotaBrillo,
        S: PALETA.gotaBase,
      }
    ),
    enemigos: {
      aceite: [
        crearSpriteDesdeMatriz(
          [
            '....OOOOOOOO....',
            '..OOAABBBBAAOO..',
            '.OAABBBBBBBBAOO.',
            '.OABWWBBBBWWBAO.',
            'OABBWRBBBBWRBBAO',
            'OABBBBBBBBBBBBAO',
            'OAAABBBTTBBBAAAO',
            '.OOOOOOOOOOOOOO.',
          ],
          {
            O: '#05070A',
            A: PALETA.aceiteBase,
            B: PALETA.aceiteBrillo,
            T: PALETA.aceiteTornasol,
            W: '#FFD23F',
            R: '#E63946',
          }
        ),
        crearSpriteDesdeMatriz(
          [
            '.....OOOOOO.....',
            '...OOABBBBAOO...',
            '..OABBBBBBBBAO..',
            '.OABWWBBBBWWBAO.',
            '.OABWRBBBBWRBAO.',
            'OAAABBBTTBBBAAAO',
            'OAAAAAAAAAAAAAAO',
            '.OOOOOOOOOOOOOO.',
          ],
          {
            O: '#05070A',
            A: PALETA.aceiteBase,
            B: PALETA.aceiteBrillo,
            T: PALETA.aceiteTornasol,
            W: '#FFD23F',
            R: '#E63946',
          }
        ),
      ],
      microplastico: [
        crearSpriteDesdeMatriz(
          [
            '..OO....OO..',
            '.OMMO..OMMO.',
            'OMHHMMMMHHMO',
            'OMMWWMMWWMMO',
            '.OMMKMMKMMO.',
            '.OMSSSSSSMO.',
            '..OSSSSSSO..',
            '...OO..OO...',
          ],
          {
            O: PALETA.gotaContorno,
            M: PALETA.microBase,
            H: PALETA.microBrillo,
            S: PALETA.microSombra,
            W: '#FFFFFF',
            K: '#0A1320',
          }
        ),
        crearSpriteDesdeMatriz(
          [
            '...OO..OO...',
            '..OMMMMMMO..',
            '.OMHHMMHHMO.',
            'OMMMWWMMWWMO',
            'OMMMKMMKMMMO',
            '.OMSSSSSSMO.',
            '..OSSO.OSSO.',
            '..OO....OO..',
          ],
          {
            O: PALETA.gotaContorno,
            M: PALETA.microBase,
            H: PALETA.microBrillo,
            S: PALETA.microSombra,
            W: '#FFFFFF',
            K: '#0A1320',
          }
        ),
      ],
      bacteria: [
        crearSpriteDesdeMatriz(
          [
            '.O..OOOO..O.',
            '..OOGGGGOO..',
            '.OGGHHHHGGO.',
            'OOGWWGGWWGOO',
            '.OGWKGGKWGO.',
            '.OGGGGGGGGO.',
            'OOGGSSSSGGOO',
            '.OOGSSSSGOO.',
            '..O.OOOO.O..',
          ],
          {
            O: PALETA.gotaContorno,
            G: PALETA.bacteriaBase,
            H: PALETA.bacteriaBrillo,
            S: PALETA.bacteriaSombra,
            W: '#FFFFFF',
            K: '#C93838',
          }
        ),
        crearSpriteDesdeMatriz(
          [
            '..O.OOOO.O..',
            '.OOGGGGGGOO.',
            'OOGGHHHHGGOO',
            '.OGWWGGWWGO.',
            '.OGWKGGKWGO.',
            'OOGGGGGGGGOO',
            '.OGGSSSSGGO.',
            '..OOGSSGOO..',
            '.O..OOOO..O.',
          ],
          {
            O: PALETA.gotaContorno,
            G: PALETA.bacteriaBase,
            H: PALETA.bacteriaBrillo,
            S: PALETA.bacteriaSombra,
            W: '#FFFFFF',
            K: '#C93838',
          }
        ),
      ],
    },
    jefeLodo: crearSpriteDesdeMatriz(
      [
        '........OOOOOOOOOOOO........',
        '......OOLBBBBBBBBBBLOO......',
        '....OOLBHHHHHHHHHHHHBLOO....',
        '...OLBHHHHHHHHHHHHHHHHBLO...',
        '..OLBHHHHHHHHHHHHHHHHHHBLO..',
        '.OLBHHBBBBBBBBBBBBBBBBHHBLO.',
        '.OBBHBBTTTTBBBBBBTTTTBBHBBO.',
        'OLBHBBTWWWWWTBBTWWWWWTBBHBLO',
        'OLBHBBTWRRRWTBBTWRRRWTBBHBLO',
        'OLBHBBTWWWWWTBBTWWWWWTBBHBLO',
        'OLBHHBBBBBBBBBBBBBBBBBBHHBLO',
        'OLBHHBBBBSSSSSSSSSSBBBBHHBLO',
        'OLBHBBBBSSSTTTTTTTTSSSBBBBLO',
        'OLBHBBBBSSSTTGGGGTTSSSBBBBLO',
        'OLBBBBBBSSSSSSSSSSSSSSBBBBLO',
        'OLBSSSSSSSSSSSSSSSSSSSSSSBLO',
        '.OLSSSSSSSSSSSSSSSSSSSSSSLO.',
        '.OOSSSSSSSSSSSSSSSSSSSSSSOO.',
        '..OOOOOOOOOOOOOOOOOOOOOOOO..',
      ],
      {
        O: '#17110A',
        L: PALETA.lodoSombra,
        B: PALETA.lodoBase,
        H: PALETA.lodoBrillo,
        S: PALETA.lodoSombra,
        T: PALETA.lodoToxico,
        G: '#C5FF87',
        W: '#FFD23F',
        R: '#E63946',
      }
    ),
    proyectilLodo: crearSpriteDesdeMatriz(
      [
        '..OOOO..',
        '.OTTTTO.',
        'OTBHHBTO',
        'OTBBBBTO',
        '.OSSSSO.',
        '..OOOO..',
      ],
      {
        O: '#17110A',
        T: PALETA.lodoToxico,
        B: PALETA.lodoBase,
        H: PALETA.lodoBrillo,
        S: PALETA.lodoSombra,
      }
    ),
  };

  return banco;
}
