#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// First inject additional key translations for "news_title_part1/2" into translations.json
const transPath = path.join(__dirname, 'src', 'translations.json');
const translations = JSON.parse(fs.readFileSync(transPath, 'utf8'));

const addKeys = {
  ES: {
    "news_title_part1": "Noticias y",
    "news_title_part2": "Empleo",
    "jobs_official_call": "Convocatoria Oficial 2026",
    "jobs_how_to_apply": "¿Cómo aplicar?",
    "jobs_official_portals": "Portales Oficiales",
    "map_active_closures": "Cierres Activos",
    "map_alternate_routes": "Rutas Alternas",
    "map_stations_under_construction": "Estaciones en Obra",
    "map_start": "Inicio:",
    "map_schedule": "Horario:",
    "map_detour": "Desvío:",
    "map_next_train": "Próximo:",
    "map_train_arriving": "Tren llegando a",
    "detail_technical_sheet": "Ficha Técnica",
    "btn_back": "Volver",
    "detail_technical_data": "Datos Técnicos",
    "detail_work_progress": "Avance de obra",
    "detail_gallery": "Galería",
    "forum_no_posts": "Sin publicaciones en esta categoría",
    "forum_select_category_err": "Selecciona una categoría"
  },
  EN: {
    "news_title_part1": "News &",
    "news_title_part2": "Jobs",
    "jobs_official_call": "Official Call 2026",
    "jobs_how_to_apply": "How to Apply?",
    "jobs_official_portals": "Official Portals",
    "map_active_closures": "Active Closures",
    "map_alternate_routes": "Alternate Routes",
    "map_stations_under_construction": "Stations in Work",
    "map_start": "Start:",
    "map_schedule": "Schedule:",
    "map_detour": "Detour:",
    "map_next_train": "Next:",
    "map_train_arriving": "Train arriving at",
    "detail_technical_sheet": "Fact Sheet",
    "btn_back": "Back",
    "detail_technical_data": "Technical Data",
    "detail_work_progress": "Work Progress",
    "detail_gallery": "Gallery",
    "forum_no_posts": "No posts in this category",
    "forum_select_category_err": "Select a category"
  },
  PT: {
    "news_title_part1": "Notícias &",
    "news_title_part2": "Empregos",
    "jobs_official_call": "Convocatória Oficial 2026",
    "jobs_how_to_apply": "Como aplicar?",
    "jobs_official_portals": "Portais Oficiais",
    "map_active_closures": "Bloqueios Ativos",
    "map_alternate_routes": "Rotas Alternativas",
    "map_stations_under_construction": "Estações em Obras",
    "map_start": "Início:",
    "map_schedule": "Horário:",
    "map_detour": "Desvio:",
    "map_next_train": "Próximo:",
    "map_train_arriving": "Trem chegando a",
    "detail_technical_sheet": "Ficha Técnica",
    "btn_back": "Voltar",
    "detail_technical_data": "Dados Técnicos",
    "detail_work_progress": "Progresso da obra",
    "detail_gallery": "Galeria",
    "forum_no_posts": "Sem publicações nesta categoria",
    "forum_select_category_err": "Selecione uma categoria"
  },
  ZH: {
    "news_title_part1": "新闻与",
    "news_title_part2": "就业",
    "jobs_official_call": "2026年官方招聘",
    "jobs_how_to_apply": "如何申请？",
    "jobs_official_portals": "官方门户网站",
    "map_active_closures": "道路封闭",
    "map_alternate_routes": "替代路线",
    "map_stations_under_construction": "施工车站",
    "map_start": "开始时间:",
    "map_schedule": "时间段:",
    "map_detour": "绕行方案:",
    "map_next_train": "下班列车:",
    "map_train_arriving": "列车即将到达",
    "detail_technical_sheet": "技术参数",
    "btn_back": "返回",
    "detail_technical_data": "技术数据",
    "detail_work_progress": "工程进度",
    "detail_gallery": "现场照片",
    "forum_no_posts": "该分类下暂无内容",
    "forum_select_category_err": "请选择一个分类"
  }
};

Object.keys(addKeys).forEach(lang => {
  if (translations[lang]) {
    Object.assign(translations[lang], addKeys[lang]);
  }
});
fs.writeFileSync(transPath, JSON.stringify(translations, null, 2), 'utf8');
console.log('✅ translations.json loaded with extra keys.');

// 2. Refactor App.jsx
const appPath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(appPath, 'utf8');
if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
content = content.replace(/\r\n/g, '\n');

let changes = 0;
function replace(oldStr, newStr, label) {
  const normOld = oldStr.replace(/\r\n/g, '\n');
  const normNew = newStr.replace(/\r\n/g, '\n');
  if (content.includes(normOld)) {
    content = content.replace(normOld, normNew);
    changes++;
    console.log(`✅ [${changes}] ${label}`);
  } else {
    console.warn(`⚠️  NOT FOUND: ${label}`);
  }
}

// ── 1. MapaTab Refactoring ──
replace(
  `  const cierresLines = [
    { id: 'c1', name: 'Cierre Av. Caracas', desc: 'Tramo con cierre total por obras de cimentación.', date: '2024-05-01', time: '24 hrs', detour: 'NQS o Carrera 24', color: '#B30000', dash: '10, 10', positions: [[4.6470, -74.0630], [4.6640, -74.0610]] },
    { id: 'c2', name: 'Cierre Av. Primero de Mayo', desc: 'Cierre preventivo para traslado de redes.', date: '2024-06-15', time: '10pm - 4am', detour: 'Av. Boyacá', color: '#B30000', dash: '10, 10', positions: [[4.580, -74.140], [4.590, -74.130]] }
  ];`,
  `  const cierresLines = [
    { id: 'c1', name: 'map_closure_caracas_name', desc: 'map_closure_caracas_desc', date: '2024-05-01', time: '24 hrs', detour: 'map_closure_caracas_detour', color: '#B30000', dash: '10, 10', positions: [[4.6470, -74.0630], [4.6640, -74.0610]] },
    { id: 'c2', name: 'map_closure_mayo_name', desc: 'map_closure_mayo_desc', date: '2024-06-15', time: '10pm - 4am', detour: 'map_closure_mayo_detour', color: '#B30000', dash: '10, 10', positions: [[4.580, -74.140], [4.590, -74.130]] }
  ];`,
  'Map: cierresLines i18n keys'
);

replace(
  `            <p className="text-[9px] font-black uppercase tracking-widest text-white/70">Tren llegando a</p>`,
  `            <p className="text-[9px] font-black uppercase tracking-widest text-white/70">{t('map_train_arriving')}</p>`,
  'Map: Tren llegando a'
);

replace(
  `              🚇 {trainStates.length} {trainStates.length === 1 ? 'tren' : 'trenes'}`,
  `              🚇 {trainStates.length} {trainStates.length === 1 ? t('map_train') : t('map_trains')}`,
  'Map: tren/trenes count'
);

replace(
  `              Próximo: {nextMin}:{String(nextSec).padStart(2, '0')}`,
  `              {t('map_next_train')} {nextMin}:{String(nextSec).padStart(2, '0')}`,
  'Map: Próximo train'
);

replace(
  `                    <p className={\`text-[8px] font-black uppercase tracking-widest whitespace-nowrap \${dark ? 'text-zinc-300' : 'text-zinc-700'}\`}>Tren {t.num}</p>`,
  `                    <p className={\`text-[8px] font-black uppercase tracking-widest whitespace-nowrap \${dark ? 'text-zinc-300' : 'text-zinc-700'}\`}>{t('map_train')} {t.num}</p>`,
  'Map: Tren number text'
);

replace(
  `                      {t.phase === 'stopped' ? \`🚉 \${st?.code}\` : \`🚆 → \${stations[t.nextIdx]?.code}\`} · {pct}%`,
  `                      {t.phase === 'stopped' ? \`🚉 \${st?.code}\` : \`🚆 → \${stations[t.nextIdx]?.code ? stations[t.nextIdx]?.code : ''}\`} · {pct}%`,
  'Map: next station fallback'
);

replace(
  `          <button onClick={() => setLayers(l => ({...l, cierres: !l.cierres}))} className={\`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md transition-colors border \${layers.cierres ? (dark ? 'bg-zinc-900/90 text-white border-red-500/50' : 'bg-white/90 text-zinc-900 border-red-500/50') : (dark ? 'bg-zinc-900/50 text-zinc-500 border-zinc-800' : 'bg-white/50 text-zinc-500 border-zinc-200')}\`}>
            🔴 Cierres Activos
          </button>
          <button onClick={() => setLayers(l => ({...l, desvios: !l.desvios}))} className={\`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md transition-colors border \${layers.desvios ? (dark ? 'bg-zinc-900/90 text-white border-green-500/50' : 'bg-white/90 text-zinc-900 border-green-500/50') : (dark ? 'bg-zinc-900/50 text-zinc-500 border-zinc-800' : 'bg-white/50 text-zinc-500 border-zinc-200')}\`}>
            🟢 Rutas Alternas
          </button>
          <button onClick={() => setLayers(l => ({...l, obras: !l.obras}))} className={\`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md transition-colors border \${layers.obras ? (dark ? 'bg-zinc-900/90 text-white border-amber-500/50' : 'bg-white/90 text-zinc-900 border-amber-500/50') : (dark ? 'bg-zinc-900/50 text-zinc-500 border-zinc-800' : 'bg-white/50 text-zinc-500 border-zinc-200')}\`}>
            🚧 Estaciones en Obra
          </button>`,
  `          <button onClick={() => setLayers(l => ({...l, cierres: !l.cierres}))} className={\`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md transition-colors border \${layers.cierres ? (dark ? 'bg-zinc-900/90 text-white border-red-500/50' : 'bg-white/90 text-zinc-900 border-red-500/50') : (dark ? 'bg-zinc-900/50 text-zinc-500 border-zinc-800' : 'bg-white/50 text-zinc-500 border-zinc-200')}\`}>
            🔴 {t('map_active_closures')}
          </button>
          <button onClick={() => setLayers(l => ({...l, desvios: !l.desvios}))} className={\`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md transition-colors border \${layers.desvios ? (dark ? 'bg-zinc-900/90 text-white border-green-500/50' : 'bg-white/90 text-zinc-900 border-green-500/50') : (dark ? 'bg-zinc-900/50 text-zinc-500 border-zinc-800' : 'bg-white/50 text-zinc-500 border-zinc-200')}\`}>
            🟢 {t('map_alternate_routes')}
          </button>
          <button onClick={() => setLayers(l => ({...l, obras: !l.obras}))} className={\`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md transition-colors border \${layers.obras ? (dark ? 'bg-zinc-900/90 text-white border-amber-500/50' : 'bg-white/90 text-zinc-900 border-amber-500/50') : (dark ? 'bg-zinc-900/50 text-zinc-500 border-zinc-800' : 'bg-white/50 text-zinc-500 border-zinc-200')}\`}>
            🚧 {t('map_stations_under_construction')}
          </button>`,
  'Map: Layer control translation'
);

replace(
  `            <h3 className={\`font-black text-sm mb-1 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{selectedClosure.name}</h3>
            <p className={\`text-xs mb-3 \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>{selectedClosure.desc}</p>
            <div className="space-y-2 text-[10px] font-bold uppercase tracking-widest">
              <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>Inicio:</span><span className={dark ? 'text-zinc-200' : 'text-zinc-700'}>{selectedClosure.date}</span></div>
              <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>Horario:</span><span className={dark ? 'text-zinc-200' : 'text-zinc-700'}>{selectedClosure.time}</span></div>
              <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>Desvío:</span><span className="text-[#2D8B3C] font-black">{selectedClosure.detour}</span></div>
            </div>`,
  `            <h3 className={\`font-black text-sm mb-1 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t(selectedClosure.name)}</h3>
            <p className={\`text-xs mb-3 \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>{t(selectedClosure.desc)}</p>
            <div className="space-y-2 text-[10px] font-bold uppercase tracking-widest">
              <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>{t('map_start')}</span><span className={dark ? 'text-zinc-200' : 'text-zinc-700'}>{selectedClosure.date}</span></div>
              <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>{t('map_schedule')}</span><span className={dark ? 'text-zinc-200' : 'text-zinc-700'}>{selectedClosure.time}</span></div>
              <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>{t('map_detour')}</span><span className="text-[#2D8B3C] font-black">{t(selectedClosure.detour)}</span></div>
            </div>`,
  'Map: closure popup translation'
);

replace(
  `            <p className="text-xs text-zinc-200 leading-snug pr-4">
              <strong className="text-amber-500">Modo Simulación:</strong> Prototipo interactivo diseñado para la Alcaldía de Bogotá. Los datos de tráfico y avance son demostrativos.
            </p>`,
  `            <p className="text-xs text-zinc-200 leading-snug pr-4">
              <strong className="text-amber-500">{t('aviso_simulacion').split(':')[0]}:</strong> {t('map_sim_warning').split(':').slice(1).join(':').trim()}
            </p>`,
  'Map: simulation warning text translation'
);

replace(
  `        <div className={\`absolute top-4 left-4 p-3 rounded-2xl shadow-xl border z-[50] text-[10px] font-black uppercase space-y-2.5 backdrop-blur-md \${dark ? 'bg-zinc-900/95 text-zinc-200 border-zinc-700' : 'bg-white/95 text-zinc-900 border-zinc-200'}\`}>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 bg-[#2D8B3C] rounded-full flex-shrink-0" /><span>En obra activa</span></div>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 bg-[#FFD600] rounded-full flex-shrink-0" /><span>Alerta / Precaución</span></div>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 bg-[#B30000] rounded-full flex-shrink-0" /><span>Cierre / Demolición</span></div>
          {trainStates.length > 0 && (
            <div className={\`flex items-center gap-2.5 border-t pt-2.5 \${dark ? 'border-zinc-700' : 'border-zinc-200'}\`}>
              <div className="w-3 h-3 bg-gradient-to-br from-[#B30000] to-[#E53935] rounded-full animate-pulse flex-shrink-0" />
              <span>{trainStates.length} {trainStates.length === 1 ? 'Tren' : 'Trenes'}</span>
            </div>
          )}
        </div>`,
  `        <div className={\`absolute top-4 left-4 p-3 rounded-2xl shadow-xl border z-[50] text-[10px] font-black uppercase space-y-2.5 backdrop-blur-md \${dark ? 'bg-zinc-900/95 text-zinc-200 border-zinc-700' : 'bg-white/95 text-zinc-900 border-zinc-200'}\`}>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 bg-[#2D8B3C] rounded-full flex-shrink-0" /><span>{t('map_active_work')}</span></div>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 bg-[#FFD600] rounded-full flex-shrink-0" /><span>{t('map_alert')}</span></div>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 bg-[#B30000] rounded-full flex-shrink-0" /><span>{t('map_closure')}</span></div>
          {trainStates.length > 0 && (
            <div className={\`flex items-center gap-2.5 border-t pt-2.5 \${dark ? 'border-zinc-700' : 'border-zinc-200'}\`}>
              <div className="w-3 h-3 bg-gradient-to-br from-[#B30000] to-[#E53935] rounded-full animate-pulse flex-shrink-0" />
              <span>{trainStates.length} {trainStates.length === 1 ? t('map_train') : t('map_trains')}</span>
            </div>
          )}
        </div>`,
  'Map: legend items translation'
);


// ── 2. NoticiasTab & NewsCard Refactoring ──
replace(
  `          <h2 className={\`text-3xl font-black italic tracking-tighter leading-tight \${dark ? 'text-white' : 'text-zinc-900'}\`}>
            Noticias y<br /><span className="text-[#B30000]">Empleo</span>
          </h2>`,
  `          <h2 className={\`text-3xl font-black italic tracking-tighter leading-tight \${dark ? 'text-white' : 'text-zinc-900'}\`}>
            {t('news_title_part1')}<br /><span className="text-[#B30000]">{t('news_title_part2')}</span>
          </h2>`,
  'News: title localized'
);

replace(
  `            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={\`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all \${
                activeFilter === f
                  ? 'bg-[#B30000] text-white shadow-md'
                  : dark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
              }\`}
            >{f === 'todos' ? 'Todo' : f}</button>`,
  `            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={\`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all \${
                activeFilter === f
                  ? 'bg-[#B30000] text-white shadow-md'
                  : dark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
              }\`}
            >{f === 'todos' ? t('filter_all') : t('filter_' + f.toLowerCase())}</button>`,
  'News: categories selector labels translation'
);

replace(
  `        <div className={\`rounded-3xl p-10 text-center border \${dark ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-zinc-50 border-zinc-200 text-zinc-400'}\`}>
          <p className="font-black text-sm uppercase tracking-widest">Sin noticias en esta categoría</p>
        </div>`,
  `        <div className={\`rounded-3xl p-10 text-center border \${dark ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-zinc-50 border-zinc-200 text-zinc-400'}\`}>
          <p className="font-black text-sm uppercase tracking-widest">{t('news_empty')}</p>
        </div>`,
  'News: empty state translation'
);

replace(
  `                    <span className="text-[9px] font-black uppercase tracking-widest">En Vivo</span>`,
  `                    <span className="text-[9px] font-black uppercase tracking-widest">{t('news_live')}</span>`,
  'News: En vivo badge translation'
);

replace(
  `                    {hero.urgency === 'Alta' ? 'bg-[#B30000] text-white' : 'bg-[#FFD600] text-zinc-900'}
                    ` + '`' + `}>{hero.type === 'breaking' ? \`🔴 \${t('ultima_hora')}\` : '📰 Actualidad'}</span>`,
  `                    {hero.urgency === 'Alta' ? 'bg-[#B30000] text-white' : 'bg-[#FFD600] text-zinc-900'}
                    ` + '`' + `}>{hero.type === 'breaking' ? \`🔴 \${t('ultima_hora')}\` : t('news_actualidad')}</span>`,
  'News: Actualidad badge translation'
);

replace(
  `                    {hero.urgency === 'Alta' ? 'bg-[#B30000] text-white' : 'bg-[#FFD600] text-zinc-900'}
                    \`}/*eslint-disable-next-line react/jsx-no-comment-textnodes*/\n                    >{hero.type === 'breaking' ? \`🔴 \${t('ultima_hora')}\` : '📰 Actualidad'}</span>`,
  `                    {hero.urgency === 'Alta' ? 'bg-[#B30000] text-white' : 'bg-[#FFD600] text-zinc-900'}
                    \`}>{hero.type === 'breaking' ? \`🔴 \${t('ultima_hora')}\` : t('news_actualidad')}</span>`,
  'News: Actualidad badge translation alternate'
);

// Detail Modal headers:
replace(
  `          <button onClick={onClose} className="absolute top-8 left-5 bg-black/50 text-white rounded-full px-4 py-2 backdrop-blur-sm text-xs font-black flex items-center gap-2 active:scale-95 hover:bg-black/70 transition-colors">
            <ArrowRight size={16} className="rotate-180" /> Volver
          </button>`,
  `          <button onClick={onClose} className="absolute top-8 left-5 bg-black/50 text-white rounded-full px-4 py-2 backdrop-blur-sm text-xs font-black flex items-center gap-2 active:scale-95 hover:bg-black/70 transition-colors">
            <ArrowRight size={16} className="rotate-180" /> {t('btn_back')}
          </button>`,
  'Detail: Volver text translation'
);

replace(
  `          <div className="mb-6">
            <button onClick={onClose} className="flex items-center gap-2 text-[#B30000] font-black uppercase text-xs tracking-widest"><ArrowRight size={16} className="rotate-180" /> Volver</button>`,
  `          <div className="mb-6">
            <button onClick={onClose} className="flex items-center gap-2 text-[#B30000] font-black uppercase text-xs tracking-widest"><ArrowRight size={16} className="rotate-180" /> {t('btn_back')}</button>`,
  'Detail: Volver secondary translation'
);

replace(
  `            <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-3">
              <span className={dark ? 'text-zinc-400' : 'text-zinc-500'}>Avance de obra</span>`,
  `            <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-3">
              <span className={dark ? 'text-zinc-400' : 'text-zinc-500'}>{t('detail_work_progress')}</span>`,
  'Detail: work progress title translation'
);

replace(
  `        {/* Galería de fotos */}
        {item.gallery && item.gallery.length > 0 && (
          <div className="mb-5">
            <h4 className={\`font-black italic text-lg mb-3 \${dark ? 'text-white' : 'text-zinc-900'}\`}>Galería</h4>`,
  `        {/* Galería de fotos */}
        {item.gallery && item.gallery.length > 0 && (
          <div className="mb-5">
            <h4 className={\`font-black italic text-lg mb-3 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t('detail_gallery')}</h4>`,
  'Detail: gallery header translation'
);

replace(
  `        {/* Datos Técnicos para estaciones */}
        {item.code && (
          <div className={\`p-6 rounded-[2rem] border shadow-sm \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
            <h4 className={\`font-black italic text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>Datos Técnicos</h4>`,
  `        {/* Datos Técnicos para estaciones */}
        {item.code && (
          <div className={\`p-6 rounded-[2rem] border shadow-sm \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
            <h4 className={\`font-black italic text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t('detail_technical_data')}</h4>`,
  'Detail: technical data header translation'
);


// ── 3. JobsSection Refactoring ──
replace(
  `            <span className={\`text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border inline-block mb-2 \${
              dark ? 'text-[#2D8B3C] border-[#2D8B3C]/40 bg-green-950/30' : 'text-[#2D8B3C] border-[#2D8B3C]/30 bg-green-50'
            }\`}>Convocatoria Oficial 2026</span>
            <h3 className={\`font-black italic text-lg leading-tight \${
              dark ? 'text-white' : 'text-zinc-900'
            }\`}>{convocatoria.titulo}</h3>
            <p className={\`text-xs font-medium mt-1 \${
              dark ? 'text-zinc-400' : 'text-zinc-600'
            }\`}>{convocatoria.descripcion}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className={\`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border \${
                dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'
              }\`}>📅 {convocatoria.fechaCierre}</span>
              <span className={\`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border \${
                dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'
              }\`}>💰 {convocatoria.salarioRango}</span>
            </div>`,
  `            <span className={\`text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border inline-block mb-2 \${
                dark ? 'text-[#2D8B3C] border-[#2D8B3C]/40 bg-green-950/30' : 'text-[#2D8B3C] border-[#2D8B3C]/30 bg-green-50'
              }\`}>{t('jobs_official_call')}</span>
              <h3 className={\`font-black italic text-lg leading-tight \${
                dark ? 'text-white' : 'text-zinc-900'
              }\`}>{t('jobs_convocatoria_title')}</h3>
              <p className={\`text-xs font-medium mt-1 \${
                dark ? 'text-zinc-400' : 'text-zinc-600'
              }\`}>{t('jobs_convocatoria_desc')}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={\`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border \${
                  dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'
                }\`}>📅 {t('jobs_convocatoria_date')}</span>
                <span className={\`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border \${
                  dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'
                }\`}>💰 {t('jobs_convocatoria_salary')}</span>
              </div>`,
  'Jobs: banner info translated'
);

replace(
  `        <h4 className={\`font-black italic text-base mb-4 flex items-center gap-2 \${
          dark ? 'text-white' : 'text-zinc-900'
        }\`}><span>¿Cómo aplicar?</span></h4>
        <div className="space-y-3">
          {pasos.map((paso) => (
            <div key={paso.paso} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-[#2D8B3C] text-white flex items-center justify-center flex-shrink-0 text-[11px] font-black mt-0.5">{paso.paso}</div>
              <div>
                <p className={\`font-black text-sm \${
                  dark ? 'text-white' : 'text-zinc-900'
                }\`}>{paso.titulo}</p>
                <p className={\`text-xs font-medium mt-0.5 leading-relaxed \${
                  dark ? 'text-zinc-400' : 'text-zinc-600'
                }\`}>{paso.desc}</p>
              </div>
            </div>
          ))}
        </div>`,
  `        <h4 className={\`font-black italic text-base mb-4 flex items-center gap-2 \${
          dark ? 'text-white' : 'text-zinc-900'
        }\`}><span>{t('jobs_how_to_apply')}</span></h4>
        <div className="space-y-3">
          {pasos.map((paso) => (
            <div key={paso.paso} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-[#2D8B3C] text-white flex items-center justify-center flex-shrink-0 text-[11px] font-black mt-0.5">{paso.paso}</div>
              <div>
                <p className={\`font-black text-sm \${
                  dark ? 'text-white' : 'text-zinc-900'
                }\`}>{t('jobs_step_' + paso.paso + '_title')}</p>
                <p className={\`text-xs font-medium mt-0.5 leading-relaxed \${
                  dark ? 'text-zinc-400' : 'text-zinc-600'
                }\`}>{t('jobs_step_' + paso.paso + '_desc')}</p>
              </div>
            </div>
          ))}
        </div>`,
  'Jobs: how to apply steps translation'
);

replace(
  `      {/* Links de contacto / portales */}
      <div className={\`rounded-3xl p-5 border shadow-sm \${
        dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'
      }\`}>
        <h4 className={\`font-black italic text-base mb-4 \${
          dark ? 'text-white' : 'text-zinc-900'
        }\`}>Portales Oficiales</h4>
        <div className="space-y-2">
          {contacto.map((c, i) => (
            <a
              key={i}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className={\`flex items-center gap-3 p-3 rounded-2xl border transition-all group \${
                dark
                  ? 'bg-zinc-800 border-zinc-700 hover:border-[#2D8B3C]/60 hover:bg-zinc-750'
                  : 'bg-zinc-50 border-zinc-200 hover:border-[#2D8B3C]/40 hover:bg-green-50'
              }\`}
            >
              <span className="text-xl flex-shrink-0">{c.icon}</span>
              <span className={\`text-sm font-black flex-1 \${
                dark ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-700 group-hover:text-zinc-900'
              }\`}>{c.nombre}</span>
              <ExternalLink size={14} className={dark ? 'text-zinc-500 group-hover:text-[#2D8B3C]' : 'text-zinc-400 group-hover:text-[#2D8B3C]'} />
            </a>
          ))}
        </div>
      </div>`,
  `      {/* Links de contacto / portales */}
      <div className={\`rounded-3xl p-5 border shadow-sm \${
        dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'
      }\`}>
        <h4 className={\`font-black italic text-base mb-4 \${
          dark ? 'text-white' : 'text-zinc-900'
        }\`}>{t('jobs_official_portals')}</h4>
        <div className="space-y-2">
          {contacto.map((c, i) => {
            const portalKeys = ['opportunity', 'secretary', 'metro'];
            return (
            <a
              key={i}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className={\`flex items-center gap-3 p-3 rounded-2xl border transition-all group \${
                dark
                  ? 'bg-zinc-800 border-zinc-700 hover:border-[#2D8B3C]/60 hover:bg-zinc-750'
                  : 'bg-zinc-50 border-zinc-200 hover:border-[#2D8B3C]/40 hover:bg-green-50'
              }\`}
            >
              <span className="text-xl flex-shrink-0">{c.icon}</span>
              <span className={\`text-sm font-black flex-1 \${
                dark ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-700 group-hover:text-zinc-900'
              }\`}>{t('jobs_portal_' + portalKeys[i])}</span>
              <ExternalLink size={14} className={dark ? 'text-zinc-500 group-hover:text-[#2D8B3C]' : 'text-zinc-400 group-hover:text-[#2D8B3C]'} />
            </a>
          )})}
        </div>
      </div>`,
  'Jobs: contact portals translation'
);

replace(
  `            <p className={\`text-[9px] font-black uppercase tracking-widest \${dark ? 'text-zinc-500' : 'text-zinc-400'}\`}>Portal de Empleo Oficial · Empresa Metro de Bogotá</p>`,
  `            <p className={\`text-[9px] font-black uppercase tracking-widest \${dark ? 'text-zinc-500' : 'text-zinc-400'}\`}>{t('jobs_portal_official_sub')}</p>`,
  'Jobs: footer subtitle translation'
);


// ── 4. EstadoTab Refactoring ──
replace(
  `      <div className="px-2 mt-2">
        <h2 className={\`text-3xl font-black italic tracking-tighter leading-tight \${dark ? 'text-white' : 'text-zinc-900'}\`}>Estado de<br /><span className="text-[#B30000]">Obra</span></h2>
      </div>`,
  `      <div className="px-2 mt-2">
        <h2 className={\`text-3xl font-black italic tracking-tighter leading-tight \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t('status_obra').split(' ')[0]} de<br /><span className="text-[#B30000]">{t('status_obra').split(' ').slice(1).join(' ')}</span></h2>
      </div>`,
  'Status: title translation'
);

replace(
  `            <p className={\`text-[9px] font-black uppercase tracking-widest mt-1 \${dark ? 'text-zinc-500' : 'text-zinc-400'}\`}>Avance General</p>`,
  `            <p className={\`text-[9px] font-black uppercase tracking-widest mt-1 \${dark ? 'text-zinc-500' : 'text-zinc-400'}\`}>{t('map_progress')}</p>`,
  'Status: Avance General label'
);

replace(
  `          <p className={\`text-[10px] font-black uppercase tracking-widest \${dark ? 'text-zinc-400' : 'text-zinc-500'}\`}>Corte Mayo 2026 · Fuente: EMB</p>`,
  `          <p className={\`text-[10px] font-black uppercase tracking-widest \${dark ? 'text-zinc-400' : 'text-zinc-500'}\`}>{t('dash_corte')}</p>`,
  'Status: progress corte source'
);

replace(
  `      {/* Frentes de Trabajo */}
      <div className={\`rounded-[2rem] p-6 shadow-sm border transition-colors \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <h3 className={\`font-black italic text-lg mb-5 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><Construction size={20} className="text-[#B30000]" /> Frentes de Trabajo</h3>`,
  `      {/* Frentes de Trabajo */}
      <div className={\`rounded-[2rem] p-6 shadow-sm border transition-colors \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <h3 className={\`font-black italic text-lg mb-5 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><Construction size={20} className="text-[#B30000]" /> {t('frentes_trabajo')}</h3>`,
  'Status: frentes de trabajo translation'
);

replace(
  `        <div className="flex gap-2 overflow-x-auto no-scroll pb-3">
          {Object.keys(LOCALIDADES).map(name => (
            <button key={name} onClick={() => setSelectedLoc(name)}
              className={\`flex-shrink-0 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all \${
                selectedLoc === name ? 'bg-[#B30000] text-white shadow-md' : dark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
              }\`}>{name}</button>
          ))}
        </div>

        {/* Tarjeta de localidad seleccionada */}
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
            <img src={loc.img} className="w-full h-full object-cover" alt={selectedLoc} onError={e => e.target.style.display = 'none'} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
              <span className="text-white font-black text-sm uppercase tracking-widest">{selectedLoc}</span>`,
  `        <div className="flex gap-2 overflow-x-auto no-scroll pb-3">
          {Object.keys(LOCALIDADES).map(name => (
            <button key={name} onClick={() => setSelectedLoc(name)}
              className={\`flex-shrink-0 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all \${
                selectedLoc === name ? 'bg-[#B30000] text-white shadow-md' : dark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
              }\`}>{t('loc_' + name.toLowerCase().replace(' ', '_'))}</button>
          ))}
        </div>

        {/* Tarjeta de localidad seleccionada */}
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
            <img src={loc.img} className="w-full h-full object-cover" alt={selectedLoc} onError={e => e.target.style.display = 'none'} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
              <span className="text-white font-black text-sm uppercase tracking-widest">{t('loc_' + selectedLoc.toLowerCase().replace(' ', '_'))}</span>`,
  'Status: selector locality names translation'
);

replace(
  `      {/* Alertas de Cierres */}
      <div className={\`rounded-[2rem] p-6 shadow-sm border transition-colors \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <h3 className={\`font-black italic text-lg mb-4 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><AlertTriangle size={20} className="text-[#FFD600]" /> Cierres Viales Activos</h3>
        <ul className="space-y-3">
          <li className="flex gap-3 items-start"><AlertTriangle className="text-[#FFD600] flex-shrink-0 mt-0.5" size={16} /><span className={\`text-sm font-medium leading-relaxed \${dark ? 'text-zinc-300' : 'text-zinc-700'}\`}><strong>Av. Caracas:</strong> Cierres en Calle 26, 39, 72 y Eje Ambiental.</span></li>
          <li className="flex gap-3 items-start"><AlertTriangle className="text-[#FFD600] flex-shrink-0 mt-0.5" size={16} /><span className={\`text-sm font-medium leading-relaxed \${dark ? 'text-zinc-300' : 'text-zinc-700'}\`}><strong>Av. Primero de Mayo:</strong> Carril único por cimentación de viaducto.</span></li>
        </ul>
        <div className={\`mt-4 p-4 rounded-2xl border text-sm font-medium \${dark ? 'bg-red-950/30 border-red-800/30 text-red-300' : 'bg-red-50 border-red-200 text-red-800'}\`}>
          <p className={\`flex items-center gap-2 mb-1 font-black uppercase tracking-widest text-[10px] \${dark ? 'text-red-400' : 'text-red-700'}\`}><Bell size={14} /> Alerta Oficial</p>
          Demolición total de estaciones TM Marly, Calle 26 y Calle 72 completada. Pilotaje profundo en curso.
        </div>`,
  `      {/* Alertas de Cierres */}
      <div className={\`rounded-[2rem] p-6 shadow-sm border transition-colors \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <h3 className={\`font-black italic text-lg mb-4 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><AlertTriangle size={20} className="text-[#FFD600]" /> {t('status_closures_active')}</h3>
        <ul className="space-y-3">
          <li className="flex gap-3 items-start"><AlertTriangle className="text-[#FFD600] flex-shrink-0 mt-0.5" size={16} /><span className={\`text-sm font-medium leading-relaxed \${dark ? 'text-zinc-300' : 'text-zinc-700'}\`}><strong>{t('status_caracas')}</strong> {t('status_caracas_desc')}</span></li>
          <li className="flex gap-3 items-start"><AlertTriangle className="text-[#FFD600] flex-shrink-0 mt-0.5" size={16} /><span className={\`text-sm font-medium leading-relaxed \${dark ? 'text-zinc-300' : 'text-zinc-700'}\`}><strong>{t('status_primero')}</strong> {t('status_primero_desc')}</span></li>
        </ul>
        <div className={\`mt-4 p-4 rounded-2xl border text-sm font-medium \${dark ? 'bg-red-950/30 border-red-800/30 text-red-300' : 'bg-red-50 border-red-200 text-red-800'}\`}>
          <p className={\`flex items-center gap-2 mb-1 font-black uppercase tracking-widest text-[10px] \${dark ? 'text-red-400' : 'text-red-700'}\`}><Bell size={14} /> {t('status_official_alert')}</p>
          {t('status_alert_text')}
        </div>`,
  'Status: alert list and closures translation'
);


// ── 5. ForoTab Refactoring ──
replace(
  `  const makeInitialPosts = () => [
    {
      id: 1, user: 'Carlos M.', avatar: '👨🏽‍💼', time: '25 May 2026',
      text: '¡Por fin! Ver el tren moverse sobre el viaducto de Bosa es muy emocionante. Llevamos años esperando esto. 🚇❤️',
      category: 'transito',
      reactions: { util: 24, afecta: 3, gusta: 41 },
      userReactions: {},
      comments: [{ id: 101, user: 'Laura P.', avatar: '👩🏻', text: '¡Totalmente de acuerdo! Un hito histórico.', time: '26 May 2026' }],
      showComments: false,
    },
    {
      id: 2, user: 'Valentina R.', avatar: '👩🏽‍💻', time: '24 May 2026',
      text: 'Los cierres en la Caracas han sido un caos logístico. Mi local perdió el 40% de ventas. Esperemos que terminen pronto las cimentaciones.',
      category: 'economico',
      reactions: { util: 58, afecta: 112, gusta: 9 },
      userReactions: {},
      comments: [
        { id: 102, user: 'Jorge A.', avatar: '👨🏾', text: 'Mismo caso en mi negocio en Calle 72. Necesitamos más apoyo del Distrito.', time: '24 May 2026' },
        { id: 103, user: 'María L.', avatar: '👩🏽', text: 'La EMB tiene un programa de compensaciones, ¿lo has revisado?', time: '25 May 2026' },
      ],
      showComments: false,
    },
    {
      id: 3, user: 'Diego F.', avatar: '👨🏻‍🔧', time: '22 May 2026',
      text: 'El intercambiador de la Calle 72 ya va al 93%. ¡Impresionante el avance! Esto va a cambiar la movilidad del norte.',
      category: 'cierres',
      reactions: { util: 77, afecta: 5, gusta: 134 },
      userReactions: {},
      comments: [],
      showComments: false,
    },
  ];`,
  `  const makeInitialPosts = () => [
    {
      id: 1, user: 'Carlos M.', avatar: '👨🏽‍💼', time: '25 May 2026',
      text: t('forum_post1_text'),
      category: 'transito',
      reactions: { util: 24, afecta: 3, gusta: 41 },
      userReactions: {},
      comments: [{ id: 101, user: 'Laura P.', avatar: '👩🏻', text: t('forum_post1_comment1'), time: '26 May 2026' }],
      showComments: false,
    },
    {
      id: 2, user: 'Valentina R.', avatar: '👩🏽‍💻', time: '24 May 2026',
      text: t('forum_post2_text'),
      category: 'economico',
      reactions: { util: 58, afecta: 112, gusta: 9 },
      userReactions: {},
      comments: [
        { id: 102, user: 'Jorge A.', avatar: '👨🏾', text: t('forum_post2_comment1'), time: '24 May 2026' },
        { id: 103, user: 'María L.', avatar: '👩🏽', text: t('forum_post2_comment2'), time: '25 May 2026' },
      ],
      showComments: false,
    },
    {
      id: 3, user: 'Diego F.', avatar: '👨🏻‍🔧', time: '22 May 2026',
      text: t('forum_post3_text'),
      category: 'cierres',
      reactions: { util: 77, afecta: 5, gusta: 134 },
      userReactions: {},
      comments: [],
      showComments: false,
    },
  ];`,
  'Forum: Initial posts text translation'
);

replace(
  `        {filteredPosts.length === 0 && (
          <div className={\`rounded-[2rem] p-10 text-center border \${dark ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-white border-zinc-200 text-zinc-400'}\`}>
            <p className="text-3xl mb-2">💬</p>
            <p className="font-black text-sm">Sin publicaciones en esta categoría</p>
          </div>
        )}`,
  `        {filteredPosts.length === 0 && (
          <div className={\`rounded-[2rem] p-10 text-center border \${dark ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-white border-zinc-200 text-zinc-400'}\`}>
            <p className="text-3xl mb-2">💬</p>
            <p className="font-black text-sm">{t('forum_no_posts')}</p>
          </div>
        )}`,
  'Forum: empty posts banner translation'
);

replace(
  `                {categoryError && <p className="text-red-500 text-[10px] font-bold mt-1">⚠️ Selecciona una categoría</p>}`,
  `                {categoryError && <p className="text-red-500 text-[10px] font-bold mt-1">⚠️ {t('forum_select_category_err')}</p>}`,
  'Forum: missing category error translation'
);

fs.writeFileSync(appPath, '\uFEFF' + content, 'utf8');
console.log(`\n✨ Done! Total changes: ${changes}`);
