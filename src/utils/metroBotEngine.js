import { METRO_SYSTEM_KNOWLEDGE } from '../data/metroKnowledge';

/**
 * Motor de Inteligencia y Recuperación de Respuestas de MetroBot IA.
 * Analiza semánticamente palabras clave, entidades del sistema, preguntas complejas y contexto
 * para responder con la información completa de la aplicación en el idioma seleccionado.
 */
export async function getMetroBotResponse(userInput, lang = 'ES', t = (k) => k) {
  if (!userInput || !userInput.trim()) {
    return t('bot_welcome') || '¡Hola! ¿En qué puedo ayudarte hoy con el Metro de Bogotá? 🚇';
  }

  const query = userInput.trim().toLowerCase();
  const langCode = (lang || 'ES').toUpperCase();
  const k = METRO_SYSTEM_KNOWLEDGE;

  // 1. SALUDOS Y BIENVENIDAS
  const greetingKeywords = ['hola', 'hello', 'olá', 'ola', 'hi', 'hey', 'buenos días', 'buenas tardes', 'buenas noches', 'saludos', 'bom dia', 'boa tarde', '你好'];
  if (greetingKeywords.some(w => query === w || query.startsWith(w + ' ') || query.endsWith(' ' + w))) {
    if (langCode === 'EN') {
      return `Hello! 😊 I'm **MetroBot**, the official AI assistant of UrbanGo and Bogotá Metro Line 1. I can answer any question regarding construction progress, the 16 stations, road closures, job openings, Tullave card recharge, or route calculations. How can I assist you today? 🚇`;
    }
    if (langCode === 'PT') {
      return `Olá! 😊 Sou o **MetroBot**, o assistente virtual oficial do UrbanGo e da Linha 1 do Metrô de Bogotá. Posso te ajudar com dúvidas sobre o avanço das obras, as 16 estações, desvios no trânsito, vagas de emprego e recarga do cartão Tullave. Em que posso te ajudar hoje? 🚇`;
    }
    if (langCode === 'ZH') {
      return `您好！😊 我是 **MetroBot**，UrbanGo 和波哥大地铁一号线的官方智能助手。我可以为您解答有关工程进度、16个车站、道路封闭绕行、招聘岗位以及 Tullave 公交卡充值等问题。请问今天有什么可以帮您的？🚇`;
    }
    return `¡Hola! Qué alegría saludarte 😊 Soy **MetroBot**, el asistente inteligente oficial de **UrbanGo** y la **Primera Línea del Metro de Bogotá (PLMB)**.\n\nPuedo responderte con total precisión sobre:\n- 📊 **Avance oficial de obra** y frentes de trabajo\n- 📍 **Las 16 estaciones** y sus ubicaciones\n- 🚧 **Cierres viales y rutas de desvío** (Avenida Caracas, Calle 72)\n- 💼 **180 vacantes de empleo** y requisitos\n- 💳 **Tarjeta Tullave / Metro** y recargas\n- ⏱️ **Horarios, frecuencias y tecnología CBTC GoA4**\n- 📱 **Cómo usar y navegar en esta aplicación**\n\n¿Qué te gustaría consultar hoy? 🚇✨`;
  }

  // 2. ¿QUÉ ES URBANGO / CÓMO USAR LA APP / FUNCIONALIDADES?
  if (
    query.includes('urbango') || 
    query.includes('la app') || 
    query.includes('la aplicación') || 
    query.includes('esta app') || 
    query.includes('que hace la app') || 
    query.includes('para que sirve') || 
    query.includes('funciones') || 
    query.includes('módulos') || 
    query.includes('como funciona la app')
  ) {
    if (langCode === 'EN') {
      return `📱 **UrbanGo Bogotá Overview:**\n\nUrbanGo is the official citizen platform for Bogotá Metro Line 1. Key features:\n- 🚇 **3D Train Simulator**: Interactive physics and train metrics\n- 🗺️ **Interactive Map**: 16 stations with real-time road closures and GPS routing\n- 📊 **Work Progress**: Live tracking by construction zones\n- 💼 **Job Center**: 180 official vacancies\n- 💬 **Citizen Forum**: Community debate and proposals\n- 💳 **Tullave Card**: Virtual card management and online recharge\n\nNavigate using the menu or ask me for any specific section!`;
    }
    return `📱 **¿Qué es UrbanGo y cómo funciona?**\n\n**UrbanGo** es la plataforma tecnológica ciudadana de la **Primera Línea del Metro de Bogotá**, diseñada para conectar a la comunidad con el proyecto en tiempo real.\n\n✨ **Módulos principales de la aplicación:**\n- 🚆 **Simulador 3D Interactivo**: Visualiza los trenes CRRC, su gálibo, capacidad y física de tracción.\n- 🗺️ **Mapa Interactivo**: Consulta las 16 estaciones, trazado de viaducto, cierres viales y cálculo de rutas alternas.\n- 📊 **Estado de Obra**: Reporte oficial con corte de avance (77.53%), hitos en Bosa, Caracas y Calle 72.\n- 💼 **Noticias y Empleo**: Información verídica y acceso a las 180 vacantes laborales de la EMB.\n- 💬 **Foro Comunitario**: Publica propuestas, califica debates y participa activamente.\n- 💳 **Saldo y Recarga Tullave**: Configura el número de tu tarjeta física (16 dígitos) y recarga tu saldo.\n- 🏛️ **Transparencia**: Financiación multilateral (BID, CAF, BEI, BIRF) y rendición de cuentas.\n\n¿Deseas que te explique alguno de estos módulos en detalle?`;
  }

  // 3. EQUIPO CREADOR / QUIÉNES SOMOS
  if (
    query.includes('equipo') || 
    query.includes('creador') || 
    query.includes('creadores') || 
    query.includes('desarrollador') || 
    query.includes('quienes somos') || 
    query.includes('gabriela') || 
    query.includes('nathalia') || 
    query.includes('nicol') || 
    query.includes('jorge')
  ) {
    return `👥 **Equipo Creador de UrbanGo Bogotá:**\n\n- 💻 **${k.equipoCreador.gabriela}**\n- 🎨 **${k.equipoCreador.nathalia}**\n- 📢 **${k.equipoCreador.nicol}**\n- 🗺️ **${k.equipoCreador.jorge}**\n\nUn equipo multidisciplinario comprometido con la innovación, la transparencia y la movilidad sostenible para Bogotá. ❤️`;
  }

  // 4. TARJETA TULLAVE / RECARGA / NÚMERO DE TARJETA / SALDO
  if (
    query.includes('tullave') || 
    query.includes('tu llave') || 
    query.includes('tarjeta') || 
    query.includes('recarga') || 
    query.includes('saldo') || 
    query.includes('nequi') || 
    query.includes('daviplata') || 
    query.includes('pse') || 
    query.includes('pasaje') || 
    query.includes('transbordo')
  ) {
    return `💳 **Tarjeta Tullave / Metro en UrbanGo:**\n\n- 🎫 **Compatibilidad**: Funciona de forma integrada para el **Metro Línea 1, TransMilenio troncal, buses SITP zonales y TransMiCable**.\n- 🔄 **Transbordos**: Ventana de **110 minutos** con transbordos a $0 o tarifa preferencial.\n- 📲 **Funcionalidad en la App**:\n  1. Ve a la pestaña **Saldo y Recarga**.\n  2. Ingresa tu número de tarjeta física de **16 dígitos** (ej. \`1000-0124-9876-5432\`). Se guarda automáticamente.\n  3. Personaliza el nombre del titular con un clic.\n  4. Realiza recargas simuladas o directas con **Nequi, Daviplata, PSE o tarjetas**.\n- ⚡ **Tecnología**: Equipada con chip **NFC / Contactless** para acceso instantáneo en torniquetes y puertas de andén.`;
  }

  // 5. ESTACIONES ESPECÍFICAS (BÚSQUEDA EXACTA O PARCIAL)
  for (const st of k.estaciones) {
    const stCodeLower = st.code.toLowerCase();
    const stNameLower = st.name.toLowerCase();
    const stLocLower = st.loc.toLowerCase();

    if (
      query.includes(stCodeLower) || 
      query.includes(stNameLower) || 
      (query.includes('calle 72') && st.code === 'E16') ||
      (query.includes('patio taller') && st.code === 'E1') ||
      (query.includes('bosa') && st.code === 'E1' && !query.includes('kennedy')) ||
      (query.includes('villavicencio') && st.code === 'E2') ||
      (query.includes('boyaca') && st.code === 'E3') ||
      (query.includes('boyacá') && st.code === 'E3') ||
      (query.includes('primero de mayo') && st.code === 'E7') ||
      (query.includes('puente aranda') && (st.code === 'E7' || st.code === 'E8')) ||
      (query.includes('ferrocarril') && st.code === 'E9') ||
      (query.includes('jimenez') && st.code === 'E12') ||
      (query.includes('jiménez') && st.code === 'E12') ||
      (query.includes('calle 26') && st.code === 'E13') ||
      (query.includes('calle 39') && st.code === 'E14') ||
      (query.includes('calle 57') && st.code === 'E15')
    ) {
      return `📍 **Estación ${st.code}: ${st.name}**\n\n- 🏙️ **Localidad**: ${st.loc}\n- 📊 **Avance constructivo**: **${st.progress}**\n- 🚦 **Estado operacional**: **${st.status}**\n- 📝 **Detalle**: ${st.desc}\n\n💡 *Puedes ubicarla en tiempo real en la pestaña **Mapa Interactivo**.*`;
    }
  }

  // 6. LISTADO COMPLETO DE LAS 16 ESTACIONES
  if (
    query.includes('estacion') || 
    query.includes('estaciones') || 
    query.includes('cuales son las estaciones') || 
    query.includes('donde pasa') || 
    query.includes('recorrido') || 
    query.includes('paradas') || 
    query.includes('stations') || 
    query.includes('linha')
  ) {
    return `🗺️ **Las 16 Estaciones de la Primera Línea del Metro:**\n\n**Tramo Suroccidente (Bosa y Kennedy):**\n- **E1**: Patio Taller Bosa (91%)\n- **E2**: Av. Villavicencio (37%)\n- **E3**: Av. Boyacá (34%)\n- **E4**: Américas (31%)\n- **E5**: Av. Las Américas (28%)\n- **E6**: Américas / NQS (25%)\n\n**Tramo Centro-Sur (Puente Aranda y Los Mártires):**\n- **E7**: Av. Primero de Mayo (22%)\n- **E8**: Puente Aranda (20%)\n- **E9**: Ferrocarril - RegioTram (18%)\n- **E10**: Calle 1 / Caracas (17%)\n- **E11**: Calle 3 / Caracas (16%)\n\n**Tramo Centro-Norte (Santa Fe, Teusaquillo y Chapinero):**\n- **E12**: Av. Jiménez (15%)\n- **E13**: Calle 26 (14%)\n- **E14**: Calle 39 / Caracas (13%)\n- **E15**: Calle 57 / Caracas (13%)\n- **E16**: Intercambiador Calle 72 (93%)\n\n🚇 Conecta Bosa con Chapinero en tan solo **27 minutos**.`;
  }

  // 7. AVANCE GENERAL DE OBRA / PORCENTAJE / HITOS
  if (
    query.includes('avance') || 
    query.includes('progreso') || 
    query.includes('porcentaje') || 
    query.includes('como va la obra') || 
    query.includes('cuanto lleva') || 
    query.includes('estado de obra') || 
    query.includes('viaducto') || 
    query.includes('progress')
  ) {
    return `📊 **Estado Oficial del Avance de Obra:**\n\n- 🏗️ **Avance General Consolidado:** **${k.proyecto.avanceGeneral}**\n- 🚇 **Viaducto Elevado:** ${k.proyecto.viaductoConstruido} de un total de ${k.proyecto.longitudTotal}.\n- 🏭 **Patio Taller de Bosa:** **${k.proyecto.patioTaller}** (cocheras y mantenimiento listas para flota completa).\n- 🔄 **Intercambiador Calle 72:** **${k.proyecto.intercambiador72}**.\n- 🚆 **Pruebas de Rodaje:** Tren número 2 activo en pruebas de vía sobre el viaducto.\n\nEl proyecto avanza conforme al cronograma hacia su operación comercial en **2028**. 📈`;
  }

  // 8. CIERRES VIALES / TRÁFICO / DESVÍOS / CARACAS / CALLE 72
  if (
    query.includes('cierre') || 
    query.includes('cierres') || 
    query.includes('desvio') || 
    query.includes('desvío') || 
    query.includes('desvios') || 
    query.includes('desvíos') || 
    query.includes('trafico') || 
    query.includes('tráfico') || 
    query.includes('caracas') || 
    query.includes('calle 72') || 
    query.includes('ruta alterna') || 
    query.includes('rutas alternas') || 
    query.includes('movilidad') || 
    query.includes('alerta vial')
  ) {
    return `🚧 **Alertas de Movilidad y Cierres Viales Activos:**\n\n1. **Avenida Caracas (Calles 26 a 39):**\n   - **Estado:** Cierre total de calzada por pilotaje del viaducto.\n   - **Desvíos sugeridos:** Carrera 10, Carrera 13, Carrera 7 o Troncal NQS.\n\n2. **Intercambiador Calle 72 con Caracas:**\n   - **Estado:** Acceso restringido por obras de conexión intermodal.\n   - **Desvíos:** Carrera 15, Carrera 24, Calle 74 o Calle 68.\n\n3. **Av. Primero de Mayo:**\n   - **Estado:** Reducción a 1 carril por cimentación de estación E7.\n   - **Desvíos:** Av. Boyacá o Autopista Sur.\n\n💡 *Puedes activar la capa de cierres viales en la pestaña **Mapa Interactivo**.*`;
  }

  // 9. EMPLEO / VACANTES / TRABAJO / CONVOCATORIA
  if (
    query.includes('empleo') || 
    query.includes('trabajo') || 
    query.includes('vacante') || 
    query.includes('vacantes') || 
    query.includes('convocatoria') || 
    query.includes('postular') || 
    query.includes('hoja de vida') || 
    query.includes('salario') || 
    query.includes('sueldo') || 
    query.includes('oferta laboral')
  ) {
    return `💼 **Convocatoria Laboral — Metro de Bogotá (180 Vacantes):**\n\n- 🏢 **Entidad**: Empresa Metro de Bogotá S.A.S. (EMB)\n- 💰 **Rango Salarial**: Entre **$2.500.000 y $6.800.000 COP** según perfil.\n\n📋 **Áreas y vacantes activas:**\n- 🚇 **Operación de Trenes**: 60 vacantes (técnicos en transporte, mecánica o electricidad).\n- 🔧 **Mantenimiento e Infraestructura**: 45 vacantes (electromecánica y sistemas de vías).\n- ⚙️ **Ingeniería y Sistemas**: 30 vacantes (Ing. Civil, Eléctrica, Mecánica o Sistemas).\n- 👷 **Atención en Estaciones**: 30 vacantes (bachilleres y técnicos con servicio al cliente).\n- 🛡️ **Seguridad y Riesgos**: 15 vacantes.\n\n📝 **¿Cómo postularte?**\nPuedes aplicar directamente desde la pestaña **Noticias y Empleo** en esta app o mediante el portal oficial **bogota.gov.co**.`;
  }

  // 10. CRONOGRAMA / APERTURA / CUÁNDO ABRE / INAUGURACIÓN
  if (
    query.includes('cuando abre') || 
    query.includes('cuándo abre') || 
    query.includes('apertura') || 
    query.includes('inauguracion') || 
    query.includes('inauguración') || 
    query.includes('2028') || 
    query.includes('2026') || 
    query.includes('2027') || 
    query.includes('fechas') || 
    query.includes('cronograma')
  ) {
    return `📅 **Cronograma Oficial de Puesta en Marcha:**\n\n- 🏁 **2024:** Ejecución masiva de obra civil e importación de los primeros trenes.\n- 🚆 **2026 (Actual):** Pruebas de rodaje técnico del Tren N.° 2 en el viaducto y alistamiento de subestaciones eléctricas.\n- 👥 **2027:** Pruebas dinámicas con simulación de pasajeros y calibración del sistema CBTC GoA4.\n- 🎉 **2028:** **Inauguración y Apertura Comercial Oficial** de la Primera Línea del Metro.\n\n¡Bogotá se prepara para su gran transformación de transporte masivo! 🏙️`;
  }

  // 11. HORARIOS / FRECUENCIAS / INTERVALOS
  if (
    query.includes('horario') || 
    query.includes('horarios') || 
    query.includes('a que hora') || 
    query.includes('a qué hora') || 
    query.includes('frecuencia') || 
    query.includes('cada cuanto') || 
    query.includes('cada cuánto') || 
    query.includes('tiempo de espera')
  ) {
    return `⏰ **Horarios de Operación y Frecuencias del Metro:**\n\n- 🌅 **Apertura:** **5:30 AM**\n- 🌙 **Cierre:** **23:00 PM (11:00 PM)**\n- 📅 **Días de servicio:** Los 7 días de la semana (365 días al año).\n- ⏱️ **Frecuencia en hora pico:** Cada **3 minutos** (20 trenes por hora en cada sentido).\n- 🚀 **Frecuencia máxima con Puertas de Andén:** Reducible hasta **90 segundos** (40 trenes por hora).\n\nOperación puntual y monitoreada 24/7 desde el Puesto Central de Control (PCC) en Bosa.`;
  }

  // 12. TECNOLOGÍA CBTC / TRENES / AUTOMATIZACIÓN / ENERGÍA
  if (
    query.includes('cbtc') || 
    query.includes('tren') || 
    query.includes('trenes') || 
    query.includes('sin conductor') || 
    query.includes('automatico') || 
    query.includes('automático') || 
    query.includes('goa4') || 
    query.includes('crrc') || 
    query.includes('electrico') || 
    query.includes('eléctrico') || 
    query.includes('energia') || 
    query.includes('energía')
  ) {
    return `🤖 **Tecnología de Vanguardia del Metro de Bogotá:**\n\n- 🚆 **Material Rodante (CRRC):** 30 trenes de **6 a 7 coches** con 140 metros de longitud.\n- 👥 **Capacidad:** **1.800 pasajeros por tren**.\n- 🧠 **Conducción CBTC GoA4:** Sistema 100% automatizado sin conductor (Communication-Based Train Control con el grado de automatización más alto del mundo).\n- ⚡ **100% Eléctrico & Sostenible:** Cero emisiones directas de CO₂ con sistema de **frenado regenerativo**, el cual recupera hasta un 30% de la energía cinética para reutilizarla en la red.\n- 🚪 **Puertas de Andén Sincronizadas:** Seguridad total para los usuarios en todas las 16 estaciones.`;
  }

  // 13. COSTO / INVERSIÓN / PRESUPUESTO / TRANSPARENCIA
  if (
    query.includes('costo') || 
    query.includes('presupuesto') || 
    query.includes('inversion') || 
    query.includes('inversión') || 
    query.includes('cuanto costo') || 
    query.includes('cuánto costó') || 
    query.includes('plata') || 
    query.includes('bancos') || 
    query.includes('bid') || 
    query.includes('caf') || 
    query.includes('transparencia')
  ) {
    return `💰 **Inversión y Estructura Financiera:**\n\n- 💵 **Presupuesto Total:** **$16.27 billones COP**.\n- 🏛️ **Aportes de Capital:**\n  - Nación (Gobierno Nacional): **70%**\n  - Distrito Capital (Bogotá): **30%**\n- 🏦 **Financiamiento Multilateral:** Banco Interamericano de Desarrollo (**BID**), Banco de Desarrollo de América Latina (**CAF**), Banco Europeo de Inversiones (**BEI**) y Banco Mundial (**BIRF**).\n- 📊 **Distribución de Recursos:** 62% obra civil e infraestructura, 18% material rodante (trenes), 12% sistemas electromecánicos y 8% gestión predial y social.`;
  }

  // 14. TIEMPO DE AHORRO / SIMULADOR DE VIAJE
  if (
    query.includes('ahorro') || 
    query.includes('cuanto tiempo') || 
    query.includes('cuánto tiempo') || 
    query.includes('demora') || 
    query.includes('tiempo de viaje') || 
    query.includes('bosa a calle 72') || 
    query.includes('simulador')
  ) {
    return `⏱️ **Ahorro de Tiempo y Beneficio Ciudadano:**\n\n- 🚇 **Tiempo total en Metro (Bosa ➔ Calle 72):** Solo **27 minutos**.\n- 🚌 **Tiempo en transporte tradicional (Bus / TM con tráfico):** Aproximadamente **1 hora y 45 minutos (105 minutos)**.\n- ⏳ **Ahorro por trayecto:** **Hasta 75 minutos diarios** que los bogotanos ganan para compartir con su familia, estudiar o descansar.\n- 🌿 **Impacto Ambiental:** Reducción de más de **170.000 toneladas de CO₂** al año.`;
  }

  // 15. REPORTAR INCIDENCIA VIAL / PROBLEMAS EN LA VÍA
  if (
    query.includes('reportar') || 
    query.includes('incidencia') || 
    query.includes('accidente') || 
    query.includes('varado') || 
    query.includes('hueco') || 
    query.includes('semaforo') || 
    query.includes('semáforo')
  ) {
    return `🚨 **Reporte Ciudadano de Incidencias Viales:**\n\nPuedes reportar eventos en la vía en tiempo real desde el botón rojo **"Reportar Incidencia Vial"** en el menú lateral o el Dashboard.\n\nTipos de reporte permitidos:\n- 💥 Accidente de tránsito\n- 🚗 Vehículo varado bloqueando calzada\n- 🚧 Obra sin señalización preventiva\n- 🚦 Semáforo dañado o intermitente\n\nTu reporte alerta inmediatamente al Centro de Control de Movilidad del Distrito.`;
  }

  // 16. FORO CIUDADANO / PARTICIPACIÓN
  if (query.includes('foro') || query.includes('comentar') || query.includes('debatir') || query.includes('propuesta') || query.includes('comunidad')) {
    return `💬 **Foro Comunitario UrbanGo:**\n\nEn la sección **Foro Comunitario** puedes:\n- 💡 Publicar iniciativas ciudadanas sobre seguridad, espacio público y transporte.\n- 🗳️ Votar y calificar propuestas de otros ciudadanos.\n- 💬 Dejar comentarios en tiempo real.\n\n¡Tu opinión cuenta para construir una mejor movilidad en Bogotá!`;
  }

  // 17. RESPUESTA INTELIGENTE DE FALLBACK CONVERSACIONAL
  if (langCode === 'EN') {
    return `I can help you with detailed information about Bogotá Metro Line 1:\n- 📊 **Progress & Milestones** (77.53% overall, Bosa Yard, Calle 72)\n- 📍 **16 Stations & Routes**\n- 🚧 **Road Closures & Detours** (Av. Caracas, Calle 72)\n- 💼 **Job Openings** (180 vacancies)\n- 💳 **Tullave Card & Recharges**\n- ⏰ **Operating Hours & CBTC GoA4 Tech**\n\nFeel free to ask any question! 🚇✨`;
  }

  return `Entiendo tu consulta sobre **"${userInput}"** 🚇\n\nPuedo darte detalles exactos sobre cualquier aspecto de la **Línea 1 del Metro de Bogotá y UrbanGo**:\n\n- 📊 **Avance de Obra:** 77.53% consolidado, 14 km de viaducto y pruebas del tren 2.\n- 📍 **16 Estaciones:** Desde Patio Taller Bosa hasta el Intercambiador Calle 72.\n- 🚧 **Cierres Viales y Desvíos:** Av. Caracas (Calles 26 a 39), Calle 72 y Av. Primero de Mayo.\n- 💼 **Empleo:** 180 vacantes activas y requisitos de postulación.\n- 💳 **Tarjeta Tullave / Metro:** Configuración de 16 dígitos y recarga en línea.\n- ⏱️ **Horarios:** 5:30 AM a 23:00 PM con frecuencias de 3 minutos.\n- 👥 **Equipo Creador:** Gabriela, Nathalia, Nicol y Jorge.\n\n¿Sobre cuál de estos temas deseas conocer más información?`;
}
