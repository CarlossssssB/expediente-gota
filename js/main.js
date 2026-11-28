// Código Gota · interacciones del portafolio
(function () {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Año del pie de página
  document.getElementById('anio').textContent = new Date().getFullYear();

  // Menú en celular
  const btn = document.getElementById('menuBtn');
  const menu = document.getElementById('menu');
  btn.addEventListener('click', () => {
    const abierto = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!abierto));
    menu.classList.toggle('abierto', !abierto);
  });
  menu.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') { btn.setAttribute('aria-expanded', 'false'); menu.classList.remove('abierto'); }
  });

  // Curvas de nivel del fondo
  const topo = document.getElementById('topo');
  const NS = 'http://www.w3.org/2000/svg';
  [[220, 180, 9, 1.3], [1380, 760, 10, 4.1], [1450, 120, 6, 2.2], [260, 900, 7, 5.6], [820, 520, 5, 3.3]].forEach(([cx, cy, anillos, semilla]) => {
    for (let k = 1; k <= anillos; k++) {
      let d = '';
      for (let a = 0; a <= 72; a++) {
        const t = (a / 72) * Math.PI * 2;
        const r = 44 * k * (1 + 0.15 * Math.sin(3 * t + semilla) + 0.08 * Math.sin(5 * t + semilla * 2 + k * 0.3));
        d += (a ? 'L' : 'M') + (cx + Math.cos(t) * r * 1.25).toFixed(1) + ' ' + (cy + Math.sin(t) * r).toFixed(1);
      }
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d + 'Z');
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'var(--topo)');
      p.setAttribute('stroke-width', k % 4 === 0 ? 2 : 1);
      topo.appendChild(p);
    }
  });

  // Terminal recreada del sistema de museos (datos de prueba)
  const lineas = [
    '[agente@centos-museos ~]$ python3 museo.py',
    '==========================================',
    '   SISTEMA GESTOR DE MUSEOS Y RECORRIDOS',
    '==========================================',
    '1-. Acceso a Publico General',
    '2-. Acceso a Administrador',
    '0-. Salir del sistema',
    '',
    'Escriba el numero de su eleccion: 2',
    'Escriba su usuario CentOS (0 para salir): ventas01',
    'Escriba su contrasena: ',
    'Acceso concedido.',
    '',
    '=== GESTION DE SOLICITUDES ===',
    '1 .- [FOL-1001] Ana Prueba | Museo El Trompo | 20/08/2026 12:00 | Estatus: En proceso',
    '2 .- [FOL-1002] Luis Demo | Museo de Cera | 22/08/2026 10:30 | Estatus: Aceptada',
    '0 .- Regresar al panel de administracion',
    '',
    'Escriba el numero de solicitud a gestionar (0 para salir): 1',
    '1. Aceptar solicitud   2. Rechazar   3. Cancelar   4. Terminada',
    'Escriba el numero de su eleccion: 1',
    'Escriba el nombre del guia asignado: Guia Ejemplo',
    '',
    'Solicitud [FOL-1001] ACEPTADA con exito.'
  ];
  const term = document.getElementById('terminal');
  const completo = lineas.join('\n');
  const cursor = '<span class="cursor"></span>';

  if (reducir || !('IntersectionObserver' in window)) {
    term.textContent = completo;
  } else {
    term.textContent = completo; // visible desde el inicio; la animación lo reescribe
    let iniciado = false;
    new IntersectionObserver((entradas, obs) => {
      if (iniciado || !entradas[0].isIntersecting) return;
      iniciado = true; obs.disconnect();
      let i = 0;
      term.textContent = '';
      (function escribir() {
        if (i >= completo.length) { term.innerHTML = escapar(completo) + cursor; return; }
        const salto = completo[i] === '\n' ? 1 : 2;
        i = Math.min(completo.length, i + salto);
        term.innerHTML = escapar(completo.slice(0, i)) + cursor;
        term.scrollTop = term.scrollHeight;
        setTimeout(escribir, completo[i - 1] === '\n' ? 90 : 14);
      })();
    }, { threshold: 0.4 }).observe(term);
  }
  function escapar(s) { return s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

  // Visor de imágenes
  const visor = document.getElementById('visor');
  const visorImg = document.getElementById('visorImg');
  document.querySelectorAll('.foto-btn').forEach((b) => {
    b.addEventListener('click', () => {
      const img = b.querySelector('img');
      visorImg.src = b.dataset.full;
      visorImg.alt = img.alt;
      if (typeof visor.showModal === 'function') visor.showModal();
      else window.open(b.dataset.full, '_blank');
    });
  });
  document.getElementById('visorCerrar').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
})();
