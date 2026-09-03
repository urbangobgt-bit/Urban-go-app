// Base de conocimiento exhaustiva de UrbanGo y la Primera Línea del Metro de Bogotá (PLMB)
// Contiene todos los datos, estaciones, cierres viales, vacantes, tarjetas Tullave, simulador de viaje, 3D y equipo creador.

export const METRO_SYSTEM_KNOWLEDGE = {
  proyecto: {
    nombre: "Primera Línea del Metro de Bogotá (PLMB)",
    avanceGeneral: "77.53% (Corte oficial Mayo 2026)",
    inversionTotal: "$16.27 billones COP (Nación 70%, Distrito 30%, banca multilateral BID, CAF, BEI, BIRF)",
    aperturaComercial: "2028 (Pruebas de rodaje con tren 2 en 2026, pruebas de pasajeros en 2027)",
    longitudTotal: "23.9 kilómetros de viaducto continuo 100% elevado",
    viaductoConstruido: "Más de 14 km de viaducto ya construido",
    patioTaller: "Patio Taller de Bosa al 91% de avance (32 hectáreas, capacidad para 60 trenes)",
    intercambiador72: "Intercambiador subterráneo y viaducto en Calle 72 al 93% de avance",
    tecnologia: "Conducción 100% automatizada sin conductor CBTC GoA4 (Communication-Based Train Control Grado 4)",
    electrificacion: "100% eléctrico, cero emisiones de gases contaminantes, frenado regenerativo que devuelve energía",
    horarioOperacion: "5:30 AM a 23:00 PM los 7 días de la semana",
    frecuencia: "3 minutos en hora pico (20 trenes/hora), ampliable hasta 90 segundos con puertas de andén sincronizadas",
    capacidadTren: "1.800 pasajeros por tren (36.000 a 72.000 pasajeros por hora y por sentido)",
    estimadoDiario: "800.000 a 1.000.000 de viajes diarios estimados",
    flota: "30 trenes automáticos fabricados por CRRC (6 a 7 coches, 140 metros de longitud)",
    ahorroTiempo: "Reduce trayectos de 1h 45m a solo 27 minutos desde Bosa hasta la Calle 72 (ahorro de hasta 75 minutos)"
  },

  estaciones: [
    { id: 1, code: 'E1', name: 'Patio Taller Bosa', loc: 'Bosa', progress: '91%', status: 'En obra', desc: 'Punto de partida de la Línea 1 y centro neurálgico de operaciones, mantenimiento y cocheras con 32 hectáreas.' },
    { id: 2, code: 'E2', name: 'Av. Villavicencio', loc: 'Kennedy', progress: '37%', status: 'En obra', desc: 'Ubicada en la Av. Villavicencio con Av. Guayacanes/Cali, conecta el suroccidente con la troncal Américas.' },
    { id: 3, code: 'E3', name: 'Av. Boyacá', loc: 'Kennedy', progress: '34%', status: 'En obra', desc: 'Intersección estratégica con la futura troncal Boyacá y barrios de Kennedy Central.' },
    { id: 4, code: 'E4', name: 'Américas', loc: 'Kennedy', progress: '31%', status: 'En obra', desc: 'Acceso directo a la troncal de las Américas y zonas residenciales y comerciales de Kennedy.' },
    { id: 5, code: 'E5', name: 'Av. Las Américas', loc: 'Kennedy', progress: '28%', status: 'En obra', desc: 'Corredor medio de las Américas, conexión multimodal con buses zonales y ciclorrutas.' },
    { id: 6, code: 'E6', name: 'Américas / NQS', loc: 'Kennedy / Puente Aranda', progress: '25%', status: 'En obra', desc: 'Nodo de conexión clave con la troncal NQS (Carrera 30) y TransMilenio.' },
    { id: 7, code: 'E7', name: 'Av. Primero de Mayo', loc: 'Puente Aranda', progress: '22%', status: 'En obra (Alerta vial activa)', desc: 'Intersección con la Av. Primero de Mayo, sector industrial y comercial de gran flujo.' },
    { id: 8, code: 'E8', name: 'Puente Aranda', loc: 'Puente Aranda', progress: '20%', status: 'En obra', desc: 'Cercana al complejo de Puente Aranda y zonas manufactureras del centro-occidente.' },
    { id: 9, code: 'E9', name: 'Ferrocarril', loc: 'Puente Aranda / Los Mártires', progress: '18%', status: 'En obra', desc: 'Futura integración con el corredor férreo de occidente (RegioTram) y carrera 40.' },
    { id: 10, code: 'E10', name: 'Calle 1 / Caracas', loc: 'Los Mártires / Santa Fe', progress: '17%', status: 'En obra', desc: 'Entrada al eje central de la Avenida Caracas e inicio del tramo centro-sur.' },
    { id: 11, code: 'E11', name: 'Calle 3 / Caracas', loc: 'Los Mártires / Santa Fe', progress: '16%', status: 'Cerrada por cimentación', desc: 'Tramo cerrado para hincado masivo de pilotes y traslado de redes secundarias.' },
    { id: 12, code: 'E12', name: 'Av. Jiménez', loc: 'Santa Fe / La Candelaria', progress: '15%', status: 'Cerrada por cimentación', desc: 'Corazón histórico, universitario y gubernamental de Bogotá. Interconexión con Eje Ambiental.' },
    { id: 13, code: 'E13', name: 'Calle 26', loc: 'Santa Fe / Teusaquillo', progress: '14%', status: 'Cerrada por cimentación', desc: 'Intermodal masiva con la Troncal Calle 26 (conexión hacia el Aeropuerto El Dorado).' },
    { id: 14, code: 'E14', name: 'Calle 39 / Caracas', loc: 'Teusaquillo / Chapinero', progress: '13%', status: 'Cerrada por cimentación', desc: 'Zona universitaria y cultural. Cierre de calzada y desvíos por Carrera 13 y Carrera 7.' },
    { id: 15, code: 'E15', name: 'Calle 57 / Caracas', loc: 'Chapinero / Teusaquillo', progress: '13%', status: 'Cerrada por cimentación', desc: 'Zona financiera y comercial de Chapinero. Cierre total de calzada TransMilenio en avance.' },
    { id: 16, code: 'E16', name: 'Intercambiador Calle 72', loc: 'Barrios Unidos / Chapinero', progress: '93%', status: 'Fase final de estructura', desc: 'Estación terminal norte de la Línea 1, paso a desnivel vehicular terminado y conexión con la futura Línea 2.' }
  ],

  alertasViales: [
    {
      tramo: "Av. Caracas entre Calles 26 y 39",
      estado: "Cierre Total",
      motivo: "Hincado masivo de pilotes y montaje de vigas U del viaducto",
      desvios: "Tomar Carrera 10, Carrera 13, Carrera 7 o Troncal NQS (Carrera 30)"
    },
    {
      tramo: "Intercambiador Calle 72 con Caracas",
      estado: "Acceso restringido y desvíos",
      motivo: "Demolición de estación antigua TM e integración con estructura elevada",
      desvios: "Carrera 15, Carrera 24, Calle 74 o Calle 68"
    },
    {
      tramo: "Av. Primero de Mayo con Carrera 68 / Villavicencio",
      estado: "Paso a 1 carril",
      motivo: "Cimentación de columnas soporte para estación E7",
      desvios: "Av. Boyacá o Autopista Sur"
    }
  ],

  empleo: {
    vacantesDisponibles: 180,
    convocatoria: "Convocatoria Oficial 2026 — Empresa Metro de Bogotá S.A.S.",
    salarios: "Desde $2.500.000 hasta $6.800.000 COP según el cargo y nivel de experiencia",
    areas: [
      { area: "Operación de Trenes", vacantes: 60, requisitos: "Técnico o tecnólogo en transporte, mecánica o electricidad con mínimo 1 año de experiencia" },
      { area: "Mantenimiento e Infraestructura", vacantes: 45, requisitos: "Técnico en mecatrónica, sistemas de rieles o electricidad industrial (turnos rotativos 24/7)" },
      { area: "Ingeniería y Sistemas", vacantes: 30, requisitos: "Profesional en Ingeniería Civil, Eléctrica, Mecánica o de Sistemas" },
      { area: "Atención al Usuario y Estaciones", vacantes: 30, requisitos: "Bachiller o técnico con excelente comunicación y vocación de servicio al ciudadano" },
      { area: "Seguridad y Gestión Operacional", vacantes: 15, requisitos: "Profesionales o tecnólogos en salud ocupacional, seguridad industrial y gestión de riesgos" }
    ],
    postulacion: "Se puede postular directamente desde la pestaña 'Noticias y Empleo' en esta aplicación o en el portal oficial distrital bogota.gov.co"
  },

  tarjetaTullave: {
    nombre: "Tarjeta Tullave / Metro Personalizada",
    compatibilidad: "Válida para Metro Línea 1, TransMilenio troncal, buses zonales SITP, TransMiCable y alimentadores",
    beneficios: "Tarifas integradas con transbordos a costo $0 o con descuento durante 110 minutos, protección de saldo por pérdida, viaje a crédito de hasta 2 pasajes",
    funcionesApp: "Permite ingresar y guardar tu número de tarjeta de 16 dígitos (ej. 1000-0124-9876-5432), editar el nombre del titular y recargar en línea vía Nequi, Daviplata, PSE o tarjeta de crédito",
    tecnologia: "Chip NFC y Contactless de radiofrecuencia para validación rápida en torniquetes y puertas de andén"
  },

  modulosApp: {
    landing3D: "Simulador 3D inmersivo con tren digital e interactivo del Metro L1, visualización de gálibo, capacidad y física de frenado",
    mapaInteractivo: "Mapa con las 16 estaciones, coordenadas GPS, cálculo de rutas óptimas, estado de obra y desvíos viales",
    estadoDeObra: "Monitoreo fotográfico y porcentual de avance por frentes de trabajo (Bosa, Caracas, Calle 72)",
    noticiasEmpleo: "Boletines oficiales de la Alcaldía Mayor, Empresa Metro de Bogotá, alertas para comerciantes y bolsa de empleo",
    foroCiudadano: "Espacio comunitario para debatir, publicar propuestas ciudadanas, votar y calificar soluciones de movilidad",
    transparencia: "Información de auditoría, fuentes de financiación multilateral, contratos y rendición de cuentas",
    saldoRecarga: "Tarjeta virtual Tullave/Metro para configurar tu tarjeta física y simular recargas de saldo instantáneas",
    perfilAjustes: "Gestión de usuario, modo oscuro/claro, selector de idioma (Español, Inglés, Portugués, Chino) y reportes de incidentes viales"
  },

  equipoCreador: {
    gabriela: "Gabriela — Líder de Proyecto & Desarrolladora Lead Software (arquitectura Full-Stack, simulación 3D, conectividad e IA MetroBot)",
    nathalia: "Nathalia — Líder de Diseño UI/UX & Identidad Visual (diseño de interfaz accesible, paleta institucional y usabilidad)",
    nicol: "Nicol — Líder de Comunicaciones, Transparencia & Estrategia Ciudadana (gestión de contenidos verídicos, transparencia y foro)",
    jorge: "Jorge — Especialista en SIG & Geolocalización GPS (cartografía interactiva, parametrización de cierres y rutas de desvío)"
  }
};
