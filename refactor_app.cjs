const fs = require('fs');
const file = 'src/App.jsx';
let content = fs.readFileSync(file, 'utf8');

const replacements = [
  // Global & Sidebar
  { from: /> Reportar Incidencia Vial</g, to: '>{t("global_report_incident")}<' },
  { from: /> Reportar Incidencia Vial</g, to: '>{t("global_report_incident")}<' }, // in case of spaces
  { from: /Elementos Guardados/g, to: '{t("global_saved_items")}' },
  { from: /No tienes elementos guardados\./g, to: '{t("global_no_saved")}' },
  { from: /VER FICHA COMPLETA/g, to: '{t("global_view_full")}' },

  // Map & Stations
  { from: /"EN OBRA ACTIVA"/g, to: 't("map_active_work").toUpperCase()' },
  { from: />EN OBRA ACTIVA</g, to: '>{t("map_active_work").toUpperCase()}<' },
  { from: /"ALERTA \/ PRECAUCIÓN"/g, to: 't("map_alert").toUpperCase()' },
  { from: />ALERTA \/ PRECAUCIÓN</g, to: '>{t("map_alert").toUpperCase()}<' },
  { from: /"CIERRE \/ DEMOLICIÓN"/g, to: 't("map_closure").toUpperCase()' },
  { from: />CIERRE \/ DEMOLICIÓN</g, to: '>{t("map_closure").toUpperCase()}<' },
  { from: /1 TREN/g, to: '1 {t("map_train").toUpperCase()}' },
  { from: /2 TRENES/g, to: '2 {t("map_trains").toUpperCase()}' },
  { from: />AVANCE</g, to: '>{t("map_progress")}<' },
  { from: />EN OBRA</g, to: '>{t("map_status_construction")}<' },
  { from: />CERRADA</g, to: '>{t("map_status_closed")}<' },
  { from: />Modo Simulación: Prototipo interactivo diseñado para la Alcaldía de Bogotá\. Los datos de tráfico y avance son demostrativos\.</g, to: '>{t("map_sim_warning")}<' },
  
  // Replace the station locations and descriptions dynamically
  { from: /'Sector Bosa \/ Kennedy'/g, to: 't("st_loc_bosa")' },
  { from: /'Sector Kennedy'/g, to: 't("st_loc_kennedy")' },
  { from: /'Sector Puente Aranda'/g, to: 't("st_loc_puente")' },
  { from: /'Sector Mártires'/g, to: 't("st_loc_martires")' },
  { from: /'Sector Santa Fe'/g, to: 't("st_loc_santafe")' },
  { from: /'Sector Teusaquillo'/g, to: 't("st_loc_teusaquillo")' },
  { from: /'Sector Chapinero'/g, to: 't("st_loc_chapinero")' },
  { from: /'Sector Barrios Unidos'/g, to: 't("st_loc_barrios")' },

  { from: /'Centro de ensamble y pruebas de trenes CRRC\. Primer tren ya en rodaje\.'/g, to: 't("st_desc_1")' },
  { from: /'Estación de alto flujo en Kennedy y conexión vial rápida\.'/g, to: 't("st_desc_2")' },
  { from: /'Intersección clave con Avenida Boyacá\.'/g, to: 't("st_desc_3")' },
  { from: /'Corredor de las Américas\. Conexión modal con sistema SITP\.'/g, to: 't("st_desc_4")' },
  { from: /'Eje central de la localidad de Kennedy\.'/g, to: 't("st_desc_5")' },
  { from: /'Confluencia con la Troncal NQS\. Piloteadoras activas\.'/g, to: 't("st_desc_6")' },
  { from: /'La Av\. Primero de Mayo presenta cierres parciales por la megaobra\.'/g, to: 't("st_desc_7")' },
  { from: /'Zona industrial de Puente Aranda con cimentación avanzada\.'/g, to: 't("st_desc_8")' },
  { from: /'Sector Ferrocarril del Sur\. Excavación de columnas\.'/g, to: 't("st_desc_9")' },
  { from: /'Inicio del corredor central de la Caracas sur\.'/g, to: 't("st_desc_10")' },
  { from: /'Obras de cimentación profunda\. Cierres viales activos\.'/g, to: 't("st_desc_11")' },
  { from: /'Demolición de Estación TransMilenio\. Impacto comercial y vial\.'/g, to: 't("st_desc_12")' },
  { from: /'Demolición de estación y obras de pilotes profundos completada\.'/g, to: 't("st_desc_13")' },
  { from: /'Caracas totalmente cerrada\. Obras activas en zona universitaria\.'/g, to: 't("st_desc_14")' },
  { from: /'Sector Chapinero central con desvíos y paso a un carril\.'/g, to: 't("st_desc_15")' },
  { from: /'Intercambiador norte al 93%\. Demolición completada y cierre de vía\.'/g, to: 't("st_desc_16")' },

  // News Badges
  { from: /'🔴 ' \+ t\('ultima_hora'\) : '📰 Actualidad'/g, to: '`🔴 ${t("ultima_hora")}` : `📰 ${t("news_yesterday")}`' }, // Just rough match
  { from: />EN VIVO</g, to: '>{t("news_live")}<' },
  { from: /min lectura/g, to: '{t("news_read")}' },
  
  // News content
  { from: /'¡Ya rueda el tren sobre el viaducto!'/g, to: 't("news_1_title")' },
  { from: /'Pruebas técnicas de rodaje del tren número 2 remolcado desde el patio taller de Bosa hasta la Estación 2, logrando 14 km de viaducto construido\. Un hito histórico para la capital\.'/g, to: 't("news_1_desc")' },
  { from: /'Impacto de movilidad en la Caracas'/g, to: 't("news_2_title")' },
  { from: /'Reducción de carriles y trancones severos por las obras del metro\. Plan de Manejo de Tráfico activo a lo largo de toda la avenida central\.'/g, to: 't("news_2_desc")' },
  { from: /'Alerta económica de comerciantes'/g, to: 't("news_3_title")' },
  { from: /'Comerciantes en Kennedy y la Calle 72 reportan afectaciones en ventas del 40% por el polvo y ruido de las demoliciones\.'/g, to: 't("news_3_desc")' },
  
  // Forum
  { from: />Participa dinámicamente en la conversación ciudadana sobre el Metro de Bogotá\.</g, to: '>{t("forum_desc")}<' },
  { from: />PUBLICAR</g, to: '>{t("forum_post_btn")}<' },
  { from: /placeholder="¿Qué piensas sobre la megaobra\?"/g, to: 'placeholder={t("forum_placeholder")}' },
  { from: /'¡Por fin! Ver el tren moverse sobre el viaducto de Bosa es muy emocionante\. Llevamos años esperando esto\. 🚇❤️'/g, to: 't("forum_mock_1")' },
  { from: /'Los cierres en la Caracas han sido un caos logístico\. Esperemos que terminen pronto las cimentaciones\.'/g, to: 't("forum_mock_2")' },
  
  // Localities & Closures
  { from: /'Cierres Viales Activos'/g, to: 't("status_closures_active")' },
  { from: /'ALERTA OFICIAL'/g, to: 't("status_official_alert")' },
  { from: /'Demolición total de estaciones TM Marly, Calle 26 y Calle 72 completada\. Pilotaje profundo en curso\.'/g, to: 't("status_alert_text")' },
  { from: /'Av\. Caracas:'/g, to: 't("status_caracas")' },
  { from: /'Cierres en Calle 26, 39, 72 y Eje Ambiental\.'/g, to: 't("status_caracas_desc")' },
  { from: /'Av\. Primero de Mayo:'/g, to: 't("status_primero")' },
  { from: /'Carril único por cimentación de viaducto\.'/g, to: 't("status_primero_desc")' },
  
  { from: /'Zona del Patio Taller y arranque del viaducto\. Avance significativo en ensamblaje de trenes y pruebas de rodaje\.'/g, to: 't("loc_desc_bosa")' },
  { from: /'Tramo central del viaducto por la Av\. de las Américas\. Cimentación profunda y montaje de dovelas en curso\.'/g, to: 't("loc_desc_kennedy")' },
  { from: /'Obras de cimentación del viaducto y consolidación de suelos\. Desvíos viales activos en la NQS y Av\. Primero de Mayo\.'/g, to: 't("loc_desc_puente")' },
  { from: /'Demolición de estaciones de TM completada\. Pilotaje profundo en curso para las estaciones Calle 39 y Calle 26\.'/g, to: 't("loc_desc_teusaquillo")' },
  { from: /'Intercambiador de la Calle 72 al 93%\. Demolición de estación TM Calle 72 completada\. Estación intermodal avanzada\.'/g, to: 't("loc_desc_barrios")' },

  // Transparency
  { from: />Empresa Metro de Bogotá S\.A\. - Datos verificados - Corte Mayo 2026</g, to: '>{t("transp_subtitle")}<' },
  { from: />Presupuesto y Ejecución</g, to: '>{t("transp_budget_title")}<' },
  { from: />INVERSIÓN TOTAL</g, to: '>{t("transp_budget_total")}<' },
  { from: /'Infraestructura Civil'/g, to: 't("transp_cat_civil")' },
  { from: /'Material Rodante'/g, to: 't("transp_cat_rolling")' },
  { from: /'Sistemas y Tecnología'/g, to: 't("transp_cat_sys")' },
  { from: /'Gestión y Social'/g, to: 't("transp_cat_social")' },
  
  { from: /'Contratación y Licitaciones'/g, to: 't("transp_bids_title")' },
  { from: /'Contratos Adjudicados'/g, to: 't("transp_bids_awarded")' },
  { from: /'Licitaciones Abiertas'/g, to: 't("transp_bids_open")' },
  { from: /'Valor Contratado'/g, to: 't("transp_bids_value")' },
  { from: /'PYMES Vinculadas'/g, to: 't("transp_bids_sme")' },

  { from: /'Auditoría Ciudadana'/g, to: 't("transp_audit_title")' },
  { from: /'Auditorías Completadas'/g, to: 't("transp_audit_completed")' },
  { from: /'Hallazgos Resueltos'/g, to: 't("transp_audit_resolved")' },
  { from: /'Informes Publicados'/g, to: 't("transp_audit_reports")' },
  { from: /'Veedurías Activas'/g, to: 't("transp_audit_active")' },

  { from: /'Impacto Ambiental'/g, to: 't("transp_env_title")' },
  { from: /'Reducción CO2\/año'/g, to: 't("transp_env_co2")' },
  { from: /'Árboles Compensados'/g, to: 't("transp_env_trees")' },
  { from: /'Viajes Diarios Est\.'/g, to: 't("transp_env_trips")' },
  { from: /'Energía Regenerada'/g, to: 't("transp_env_energy")' },

  { from: />Cronograma de Hitos</g, to: '>{t("transp_schedule_title")}<' },
  { from: /'Firma Acta de Inicio'/g, to: 't("transp_milestone_1")' },
  { from: /'Inicio de Obra \(Intercambiador\)'/g, to: 't("transp_milestone_2")' },
  { from: /'Llegada Trenes Pruebas'/g, to: 't("transp_milestone_3")' },
  { from: /'Operación Comercial'/g, to: 't("transp_milestone_4")' },
];

replacements.forEach(({from, to}) => {
  content = content.replace(from, to);
});

fs.writeFileSync(file, content);
console.log("App.jsx refactored successfully!");
