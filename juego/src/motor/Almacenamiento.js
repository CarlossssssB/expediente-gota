// Gestión segura de localStorage con try/catch para guardar récords y preferencias

const CLAVE_DATOS = 'codigo_gota_operacion_cristalina_v1';

const DATOS_POR_DEFECTO = {
  mejorTiempoSeg: null,
  mejorGotas: 0,
  totalGotasPosibles: 0,
  silenciado: false,
  reducirMovimiento: false,
};

/**
 * Carga los datos persistentes del jugador sin romper la ejecución si localStorage falla.
 */
export function cargarDatosGuardados() {
  try {
    const crudo = window.localStorage.getItem(CLAVE_DATOS);
    if (!crudo) return { ...DATOS_POR_DEFECTO };
    const parseado = JSON.parse(crudo);
    return {
      ...DATOS_POR_DEFECTO,
      ...parseado,
    };
  } catch (error) {
    // En navegación privada estricta o contextos bloqueados devolvemos valores seguros
    return { ...DATOS_POR_DEFECTO };
  }
}

/**
 * Guarda de forma segura los datos de progreso y preferencias.
 */
export function guardarDatos(parcial) {
  try {
    const actuales = cargarDatosGuardados();
    const siguientes = { ...actuales, ...parcial };
    window.localStorage.setItem(CLAVE_DATOS, JSON.stringify(siguientes));
    return siguientes;
  } catch (error) {
    return { ...DATOS_POR_DEFECTO, ...parcial };
  }
}

/**
 * Actualiza los récords de tiempo y coleccionables al completar la misión.
 */
export function registrarVictoria({ tiempoSeg, gotas, totalGotas }) {
  const actuales = cargarDatosGuardados();
  const nuevoMejorTiempo =
    actuales.mejorTiempoSeg === null
      ? tiempoSeg
      : Math.min(actuales.mejorTiempoSeg, tiempoSeg);
  const nuevoMejorGotas = Math.max(actuales.mejorGotas || 0, gotas);

  return guardarDatos({
    mejorTiempoSeg: Number(nuevoMejorTiempo.toFixed(1)),
    mejorGotas: nuevoMejorGotas,
    totalGotasPosibles: Math.max(actuales.totalGotasPosibles || 0, totalGotas),
  });
}
