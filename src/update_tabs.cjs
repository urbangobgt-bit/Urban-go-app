const fs = require('fs');
let code = fs.readFileSync('src/App.jsx', 'utf8');

const replacements = [
  // Noticias y Empleo
  { from: '🔴 Última Hora', to: '🔴 {t(\'ultima_hora\')}' },
  { from: '>Movilidad<', to: '>{t(\'movilidad\')}<' },
  { from: 'category: \'Movilidad\'', to: 'category: t(\'movilidad\')' },
  { from: '>Talento Metro<', to: '>{t(\'talento_metro\')}<' },
  { from: '>Vacantes Laborales<', to: '>{t(\'vacantes_laborales\')}<' },
  { from: '>Ver Noticia Completa<', to: '>{t(\'ver_noticia_completa\')}<' },
  { from: '>Noticias Relacionadas<', to: '>{t(\'noticias_relacionadas\')}<' },
  { from: '>Fecha de Publicación<', to: '>{t(\'fecha_publicacion\')}<' },
  { from: '>Leer Más<', to: '>{t(\'leer_mas\')}<' },

  // Estado de Obra y Transparencia
  { from: '>Avance General del Proyecto<', to: '>{t(\'avance_general\')}<' },
  { from: '>Frentes de Trabajo<', to: '>{t(\'frentes_trabajo\')}<' },
  { from: 'name: \'Patio Taller\'', to: 'name: t(\'patio_taller\')' },
  { from: '>Patio Taller<', to: '>{t(\'patio_taller\')}<' },
  { from: 'name: \'Viaducto\'', to: 'name: t(\'viaducto\')' },
  { from: '>Viaducto<', to: '>{t(\'viaducto\')}<' },
  { from: 'name: \'Consolidación Suelos\'', to: 'name: t(\'consolidacion_suelos\')' },
  { from: '>Consolidación de Suelos<', to: '>{t(\'consolidacion_suelos\')}<' },
  { from: 'name: \'Estaciones\'', to: 'name: t(\'estaciones\')' },
  { from: '>Estaciones<', to: '>{t(\'estaciones\')}<' },
  { from: '>Avance por Localidad<', to: '>{t(\'avance_localidad\')}<' },
  { from: '>Presupuesto y Ejecución<', to: '>{t(\'presupuesto_ejecutado\')}<' },
  { from: '>Licitaciones Abiertas<', to: '>{t(\'licitaciones_abiertas\')}<' },
  { from: '>Rendición de Cuentas<', to: '>{t(\'rendicion_cuentas\')}<' },
  { from: '>Descargar Reporte PDF<', to: '>{t(\'descargar_reporte\')}<' },
  { from: '>Gobierno Abierto y<br /><span className="text-[#B30000]">Rendición de Cuentas</span><', to: '>{t(\'rendicion_cuentas\')}<' },

  // Foro
  { from: '>Foro Comunitario<', to: '>{t(\'foro_comunitario\')}<' },
  { from: '>Participa en la conversación ciudadana<', to: '>{t(\'participa_conversacion\')}<' },
  { from: 'placeholder="Escribe tu comentario..."', to: 'placeholder={t(\'escribe_comentario\')}' },
  { from: '>Publicar<', to: '>{t(\'publicar\')}<' },
  { from: '>Comentarios Recientes<', to: '>{t(\'comentarios_recientes\')}<' },

  // Perfil
  { from: '>Editar Perfil<', to: '>{t(\'editar_perfil\')}<' },
  { from: '>Nombre de Usuario<', to: '>{t(\'nombre_usuario\')}<' },
  { from: '>Rol Ciudadano<', to: '>{t(\'rol_ciudadano\')}<' },
  { from: '>Apariencia<', to: '>{t(\'apariencia\')}<' },
  { from: '>Modo Oscuro / Claro<', to: '>{t(\'modo_oscuro_claro\')}<' },
  { from: '>Guardar Cambios<', to: '>{t(\'guardar_cambios\')}<' },
  { from: '>Cerrar Sesión<', to: '>{t(\'cerrar_sesion\')}<' },

  // Map
  { from: '>Simulación Automática<', to: '>{t(\'simulacion_auto\')}<' },
  { from: '>Cierres Viales Activos<', to: '>{t(\'cierres_viales\')}<' },
  { from: '>Rutas Alternas Sugeridas<', to: '>{t(\'rutas_alternas\')}<' },
  { from: '>Estaciones en Obra<', to: '>{t(\'estaciones_obra\')}<' },
  { from: '>Tramos Completados<', to: '>{t(\'tramos_completados\')}<' },
  { from: '>Ver Ficha Completa de Estación<', to: '>{t(\'ver_ficha_estacion\')}<' },
  { from: '>Modo Simulación: Prototipo interactivo diseñado para la Alcaldía de Bogotá.<', to: '>{t(\'aviso_simulacion\')}<' },
];

replacements.forEach(rep => {
  code = code.replaceAll(rep.from, rep.to);
});

fs.writeFileSync('src/App.jsx', code);
console.log('Tabs replacements applied');
