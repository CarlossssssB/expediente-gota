# Operación Cristalina — Código Gota

Videojuego indie 2D de plataformas desarrollado en **HTML5, CSS3 y JavaScript puro (ES Modules)** para ejecutarse de forma estática en GitHub Pages dentro de la ruta `/juego/` del portafolio **Código Gota** (`@codigogotaa`).

---

## Cómo jugar

La **Agente Gota** se infiltra en la red hidráulica para limpiar los contaminantes antes de que lleguen a la purificadora del **Garrafón Rosa**.

### Controles en computadora
- **Moverse:** `A` / `D` o `◀` / `▶`
- **Saltar / Doble salto:** `Espacio`, `W` o `▲`
- **Disparar chorro limpiador:** `J` (o `Z`)
- **Pausar:** `Esc` o `P`
- **Silenciar / activar audio:** `M` o el botón superior `AUDIO`

### Controles en celular o tablet
- Botonera táctil *multi-touch* en pantalla (`◀`, `▶`, `CHORRO`, `SALTAR`, `START`).
- En orientación **vertical**, los controles quedan debajo del lienzo sin tapar la acción.
- En orientación **horizontal**, el juego aprovecha toda la pantalla y los controles flotan semitransparentes en las esquinas inferiores.

### Reglas de misión
- Tienes **3 corazones en forma de gota**. Conforme pierdes vida, Agente Gota se vuelve visualmente más turbia; al activar **filtros** (puntos de control), guardas tu progreso y recuperas salud y transparencia.
- Recoge **gotas de datos `</>`** y limpia **manchas de aceite**, **microplásticos** y **bacterias**.
- Supera los 3 sectores (*Tubería principal*, *Cisterna central* y *Planta de tratamiento*) y vence a **El Lodo** en sus **3 fases** para completar la misión.

---

## Tecnologías y decisiones técnicas

- **JavaScript puro (ES Modules) + Canvas 2D (`320×180` lógico):** Se eligió frente a un motor externo (como Phaser 3) para eliminar dependencias de CDN, lograr carga instantánea en GitHub Pages, mantener `image-rendering: pixelated` estricto y adaptar libremente la UI táctil tanto en vertical como en horizontal.
- **Bucle a 60 FPS con paso fijo (`1/60 s`):** Garantiza físicas y saltos consistentes sin importar si el monitor corre a 60 Hz o 120 Hz. Incluye *coyote time* y *jump buffer* para una respuesta ágil.
- **Gráficos 100% originales generados en código:** Todos los sprites (Agente Gota con sus estados de turbidez, Garrafón Rosa con 4 expresiones, enemigos, jefe y coleccionables) se dibujan desde matrices de píxeles en lienzos *offscreen* al iniciar, sin recursos de terceros.
- **Niveles basados en datos (`.json`):** Los 3 niveles y la arena del jefe están definidos en `src/niveles/*.json` e interpretados por `CargadorNivel.js`.
- **Audio sintetizado con Web Audio API:** Todos los efectos son generados por código (`AudioSintetico.js`), se desbloquean únicamente tras la primera interacción del usuario y pueden silenciarse en cualquier momento.
- **Accesibilidad y persistencia:** Incluye opción para **reducir el movimiento** (elimina sacudidas, parpadeos intensos y animaciones bruscas) y almacenamiento en `localStorage` envuelto en `try/catch` para récords y preferencias.

---

## Texto para tu portafolio — "Misión 04"

> **MISIÓN 04: OPERACIÓN CRISTALINA** *(Proyecto personal / Videojuego indie web)*
>
> - **Objetivo:** Diseñar y programar un videojuego 2D jugable directo en el navegador dentro de GitHub Pages, integrando la identidad visual de **Código Gota** y la mascota de nuestra purificadora de agua en una experiencia interactiva apta para escritorio y móvil.
> - **Operación:** Se construyó un motor modular en JavaScript puro y Canvas 2D a 60 FPS con gráficos *pixel art* generados en código, niveles desacoplados en JSON, efectos de sonido sintetizados mediante Web Audio API, controles táctiles adaptativos (vertical/horizontal) y *briefings* con estética de expediente clasificado.
> - **Resultado:** Un juego completo de 3 niveles y un jefe final de 3 fases, con persistencia local de récords y enfoque de accesibilidad (*reducir movimiento* y control de audio), pensado como cierre interactivo del portafolio.
