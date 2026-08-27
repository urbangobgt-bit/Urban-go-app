const fs = require('fs');

let codeApp = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Vista Detallada
codeApp = codeApp.replace(/<Share2 size={20} \/> Compartir/g, '<Share2 size={20} /> {t("btn_share", "COMPARTIR")}');
codeApp = codeApp.replace(/3 min read/g, '{t("news_read_time", "3 min de lectura")}');
codeApp = codeApp.replace(/Empresa Metro de Bogotá/g, '{t("news_author_emb", "Empresa Metro de Bogotá")}');
codeApp = codeApp.replace(/Comunicado Oficial EMB/g, '{t("news_source_emb", "Comunicado Oficial EMB")}');
codeApp = codeApp.replace(/BREAKING NEWS/g, '{t("breaking_news", "ÚLTIMA HORA")}');
codeApp = codeApp.replace(/MOBILITY/g, '{t("news_mobility", "MOVILIDAD")}');
codeApp = codeApp.replace(/Guardar/g, '{t("btn_save", "GUARDAR")}'); // Fix "GUARDAR" which was complicated by SVG

// news titles rendering
codeApp = codeApp.replace(/\{t\(n\.title\)\}/g, "{t(n.title, 'Título de la Noticia')}");
codeApp = codeApp.replace(/\{t\(hero\.title\)\}/g, "{t(hero.title, 'Título de la Noticia')}");
codeApp = codeApp.replace(/\{item\.title \|\| item\.name\}/g, "{t(item.title || item.name, item.title || item.name)}");

// full content
codeApp = codeApp.replace(/\{item\.fullContent\}/g, "{t(item.fullContent, item.fullContent)}");
codeApp = codeApp.replace(/fullContent: \`El pasado 22 de mayo de 2026, Bogotá alcanzó un hito histórico[^`]*\`/g, 'fullContent: "news_1_full"');
codeApp = codeApp.replace(/fullContent: \`La construcción de la Primera Línea del Metro de Bogotá ha transformado significativamente la movilidad sobre la Avenida Caracas[^`]*\`/g, 'fullContent: "news_2_full"');
codeApp = codeApp.replace(/fullContent: \`Los comerciantes ubicados en los corredores de influencia directa de la Primera Línea del Metro de Bogotá han reportado una disminución promedio del 40% en sus ventas[^`]*\`/g, 'fullContent: "news_3_full"');

// 2. Comentarios
codeApp = codeApp.replace(/TRAFFIC &/g, '{t("tag_traffic", "TRÁFICO &")}');
codeApp = codeApp.replace(/ECONOMIC IMPACT/g, '{t("tag_economic", "IMPACTO ECONÓMICO")}');
codeApp = codeApp.replace(/ROAD CLOSURES/g, '{t("tag_road", "CIERRES VIALES")}');
codeApp = codeApp.replace(/>¡Por fin! Ver el tren moverse sobre el viaducto de Bosa es muy emocionante[^<]*</g, '>{t("forum_post1_text", "¡Por fin! Ver el tren moverse sobre el viaducto de Bosa es muy emocionante...")}<');
codeApp = codeApp.replace(/>Los cierres en la Caracas han sido un caos logístico[^<]*</g, '>{t("forum_post2_text", "Los cierres en la Caracas han sido un caos logístico...")}<');
codeApp = codeApp.replace(/>El intercambiador de la Calle 72 ya va al 93%[^<]*</g, '>{t("forum_post3_text", "El intercambiador de la Calle 72 ya va al 93%...")}<');
codeApp = codeApp.replace(/>HELPFUL</g, '>{t("btn_helpful", "ÚTIL")}<');
codeApp = codeApp.replace(/>AFFECTS ME</g, '>{t("btn_affects", "ME AFECTA")}<');
codeApp = codeApp.replace(/>LIKE</g, '>{t("btn_like", "ME GUSTA")}<');
codeApp = codeApp.replace(/>COMMENTS</g, '>{t("btn_comments", "COMENTARIOS")}<');

// 4. Reportar Incidencia
codeApp = codeApp.replace(/> Reportar Incidencia Vial/g, '> {t("btn_report_incident", "REPORTAR INCIDENCIA VIAL")}');
codeApp = codeApp.replace(/>Reportar Incidencia Vial</g, '>{t("btn_report_incident", "REPORTAR INCIDENCIA VIAL")}<');

fs.writeFileSync('src/App.jsx', codeApp);

let codeMap = fs.readFileSync('src/components/InteractiveMap.jsx', 'utf8');
codeMap = codeMap.replace(/>avance</g, '>{t("map_progress", "AVANCE")}<');
codeMap = codeMap.replace(/status: 'En obra'/g, 'status: t("status_en_obra", "EN OBRA")');
codeMap = codeMap.replace(/status: 'Cerrada'/g, 'status: t("status_cerrada", "CERRADA")');
codeMap = codeMap.replace(/>Ver Ficha Completa</g, '>{t("btn_ver_ficha", "VER FICHA COMPLETA")}<');
fs.writeFileSync('src/components/InteractiveMap.jsx', codeMap);

let codeSaldo = fs.readFileSync('src/components/SaldoCard.jsx', 'utf8');
codeSaldo = codeSaldo.replace(/>Metro Bogotá</g, '>{t("card_balance_sub", "Metro Bogotá")}<');
codeSaldo = codeSaldo.replace(/\{t\('saldo_title'\)\}<br \/>/g, '{t("card_balance", "Saldo de Tarjeta")}<br />');
fs.writeFileSync('src/components/SaldoCard.jsx', codeSaldo);
