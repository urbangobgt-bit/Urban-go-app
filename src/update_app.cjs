const fs = require('fs');
let code = fs.readFileSync('src/App.jsx', 'utf8');

const replacements = [
  // Premium Header
  { from: '>Volver a Inicio<', to: '>{t(\'dash_volver\')}<' },
  { from: '>Ir a mi Perfil<', to: '>{t(\'dash_perfil\')}<' },
  { from: 'title="Volver a Inicio"', to: 'title={t(\'dash_volver\')}' },
  { from: 'title="Ir a mi Perfil"', to: 'title={t(\'dash_perfil\')}' },
  { from: /¡Hola,\s*\{\s*user\?\.\s*name\s*\|\|\s*'Ciudadano'\s*\}\s*!/g, to: '{\n  t(\'dash_hola\').replace(\'{name}\', user?.name || \'Ciudadano\')\n}' },
  { from: '>Apertura estimada:<', to: '>{t(\'dash_apertura\')}<' },
  { from: '>Avance:<', to: '>{t(\'dash_avance\')}<' },
  { from: 'Apertura estimada:', to: '{t(\'dash_apertura\')}' },
  { from: 'Avance:', to: '{t(\'dash_avance\')}' },

  // Alertas
  { from: '>Centro de Alertas de Movilidad<', to: '>{t(\'centro_alertas\')}<' },
  { from: '>En tiempo real · Metro L1<', to: '>{t(\'en_tiempo_real\')}<' },
  { from: /\{\['Todas',\s*'Bosa\/Kennedy',\s*'Caracas\/Chapinero',\s*'Teusaquillo'\]\.map/g, to: '{[t(\'todas\'), \'Bosa/Kennedy\', \'Caracas/Chapinero\', \'Teusaquillo\'].map' },
  { from: 'notifLocalidad === \'Todas\'', to: 'notifLocalidad === t(\'todas\')' },
  { from: '>No hay alertas vigentes para esta localidad.<', to: '>{t(\'no_alertas\')}<' },
  { from: '>Ver todo →<', to: '>{t(\'ver_todo\')}<' },
  { from: '>Empresa Metro de Bogotá · Oficial<', to: '>{t(\'emb_oficial\')}<' },
  
  // Search
  { from: '>Buscador Inteligente<', to: '>{t(\'buscador_title\')}<' },
  { from: 'placeholder="Ej. Calle 72, Empleo, Foro..."', to: 'placeholder={t(\'buscar_ph_dinamico\')}' },
  { from: '>💼 Empleo<', to: '>{t(\'btn_empleo\')}<' },
  { from: '>📍 Calle 72<', to: '>{t(\'btn_calle72\')}<' },
  { from: '>💬 Foro<', to: '>{t(\'btn_foro\')}<' },

  // Report Modal
  { from: '> Reportar Incidencia Vial<', to: '> {t(\'reportar_title\')}<' },
  { from: '>Tipo de Incidencia<', to: '>{t(\'tipo_incidencia\')}<' },
  { from: '>Ubicación / Descripción<', to: '>{t(\'ubicacion_desc\')}<' },
  { from: '>Enviar Reporte<', to: '>{t(\'enviar_reporte\')}<' },
  { from: '>Accidente de Tránsito<', to: '>{t(\'opt_accidente\')}<' },
  { from: '>Vehículo Varado<', to: '>{t(\'opt_varado\')}<' },
  { from: '>Obra no señalizada<', to: '>{t(\'opt_obra\')}<' },
  { from: '>Semáforo dañado<', to: '>{t(\'opt_semaforo\')}<' },
  { from: 'placeholder="Ej. Calle 72 con Caracas, carril oriental..."', to: 'placeholder={t(\'reportar_ph\')}' },

  // Sidebar
  { from: '>Navegación<', to: '>{t(\'sidebar_navegacion\')}<' },
  { from: 'label: \'Inicio\'', to: 'label: t(\'sidebar_inicio\')' },
  { from: 'label: \'Mapa Interactivo\'', to: 'label: t(\'sidebar_mapa\')' },
  { from: 'label: \'Noticias y Empleo\'', to: 'label: t(\'sidebar_noticias\')' },
  { from: 'label: \'Estado de Obra\'', to: 'label: t(\'sidebar_estado\')' },
  { from: 'label: \'Foro Comunitario\'', to: 'label: t(\'sidebar_foro\')' },
  { from: 'label: \'Transparencia\'', to: 'label: t(\'sidebar_transparencia\')' },
  { from: 'label: \'Perfil y Ajustes\'', to: 'label: t(\'sidebar_perfil\')' },
  { from: '>Modo Claro<', to: '>{t(\'sidebar_modo_claro\')}<' },
  { from: '>Modo Oscuro<', to: '>{t(\'sidebar_modo_oscuro\')}<' },
  { from: 'dark ? \'Modo Claro\' : \'Modo Oscuro\'', to: 'dark ? t(\'sidebar_modo_claro\') : t(\'sidebar_modo_oscuro\')' },
  { from: '> Reportar Incidencia Vial<', to: '>{t(\'sidebar_reportar_btn\')}<' },
  { from: 'Prototipo de Movilidad Inteligente<br />\n                      Alcaldía Mayor de Bogotá - Secretaría Distrital de Movilidad', to: '{t(\'sidebar_proto\')}<br />\n                      {t(\'sidebar_alcaldia\')}' },
  { from: '>© 2026 — Todos los derechos reservados<', to: '>{t(\'sidebar_copyright\')}<' },

  // Bottom Nav Mobile
  { from: 'label="Inicio"', to: 'label={t(\'mobile_inicio\')}' },
  { from: 'label="Mapa"', to: 'label={t(\'mobile_mapa\')}' },
  { from: 'label="Noticias"', to: 'label={t(\'mobile_noticias\')}' },
  { from: 'label="Estado"', to: 'label={t(\'mobile_estado\')}' },
  { from: 'label="Foro"', to: 'label={t(\'mobile_foro\')}' },
  { from: 'label="Transp."', to: 'label={t(\'mobile_transp\')}' },
  { from: 'label="Perfil"', to: 'label={t(\'mobile_perfil\')}' },

  // DashboardTab
  { from: '>En línea • Asistente Oficial<', to: '>{t(\'bot_online\')}<' },
  { from: '>Pregúntame sobre obras, vacantes y rutas alternas<', to: '>{t(\'bot_subtitle\')}<' },
  { from: '>Avance de Proyecto<', to: '>{t(\'dash_avance_proyecto\')}<' },
  { from: '>Línea 1 del Metro<', to: '>{t(\'dash_linea1\')}<' },
  { from: '>(Corte Técnico Oficial: Mayo de 2026)<', to: '>{t(\'dash_corte\')}<' },
  { from: '>Simulador de Viaje L1<', to: '>{t(\'dash_simulador\')}<' },
  { from: '>Impacto Ciudadano y Ahorro<', to: '>{t(\'dash_impacto\')}<' },
  { from: '>Selecciona tu Trayecto<', to: '>{t(\'dash_selecciona_ruta\')}<' },
  { from: '>Transporte Tradicional (TM / Bus)<', to: '>{t(\'dash_transporte_trad\')}<' },
  { from: '>Línea 1 Metro de Bogotá<', to: '>{t(\'dash_metro_l1\')}<' },
  { from: '>Tiempo Ahorrado<', to: '>{t(\'dash_tiempo_ahorrado\')}<' },
  { from: '>Por cada trayecto<', to: '>{t(\'dash_por_trayecto\')}<' },
  { from: '>Eco-Impacto<', to: '>{t(\'dash_eco_impacto\')}<' },
  { from: '>Reducción CO₂<', to: '>{t(\'dash_reduccion_co2\')}<' },

  // BubblesHero
  { from: 'label: \'Mapa Interactivo\'', to: 'label: t(\'bubble_mapa\')' },
  { from: 'label: \'Estado de Obra\'', to: 'label: t(\'bubble_estado\')' },
  { from: 'label: \'Noticias\'', to: 'label: t(\'bubble_noticias\')' },
  { from: 'label: \'Empleo\'', to: 'label: t(\'bubble_empleo\')' },
  { from: 'label: \'Foro\'', to: 'label: t(\'bubble_foro\')' },

  // ChatModal
  { from: '>En línea<', to: '>{t(\'bot_chat_en_linea\')}<' },
  { from: '>Hoy<', to: '>{t(\'bot_hoy\')}<' },
  { from: 'placeholder="Escríbeme tu consulta aquí..."', to: 'placeholder={t(\'bot_placeholder\')}' },
];

replacements.forEach(rep => {
  code = code.replaceAll(rep.from, rep.to);
});

code = code.replace(/const SUGGESTIONS = \[\'¿Cuáles son las estaciones\?\'[^\]]+\];/g, 'const SUGGESTIONS = [t(\'bot_sug_estaciones\'), t(\'bot_sug_apertura\'), t(\'bot_sug_horarios\'), t(\'bot_sug_cbtc\'), t(\'bot_sug_avance\'), t(\'bot_sug_empleo\')];');

code = code.replace(/text:\s*'¡Hola! Qué alegría saludarte 😊 Soy \*\*MetroBot\*\*[^\']+\'/g, "text: t('bot_welcome')");

fs.writeFileSync('src/App.jsx', code);
console.log('Replacements applied');
