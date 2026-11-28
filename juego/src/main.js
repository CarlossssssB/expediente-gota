// Punto de entrada de "Operación Cristalina" — Código Gota

import { Entrada } from './motor/Entrada.js';
import { Juego } from './motor/Juego.js';
import { AudioSintetico } from './audio/AudioSintetico.js';
import { crearBancoSprites } from './graficos/Sprites.js';
import { configurarControlesUI } from './interfaz/ControlesTactiles.js';
import { EscenaInicio } from './escenas/EscenaInicio.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('lienzo-juego');
  const entrada = new Entrada();
  const audio = new AudioSintetico();
  const sprites = crearBancoSprites();

  const juego = new Juego({ canvas, entrada, audio, sprites });

  // El audio se desbloquea únicamente después de la primera interacción del usuario
  entrada.iniciar(() => audio.desbloquear());
  entrada.onToggleAudio = () => juego.alternarAudio();

  configurarControlesUI({ juego, entrada });

  juego.cambiarEscena(new EscenaInicio(juego));
  juego.iniciar();
});
