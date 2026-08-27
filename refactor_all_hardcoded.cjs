#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// 1. Update translations.json
const transPath = path.join(__dirname, 'src', 'translations.json');
const translations = JSON.parse(fs.readFileSync(transPath, 'utf8'));

const newKeys = {
  ES: {
    "transp_budget_sub": "Inversión total: $16.27 billones COP",
    "transp_bids_sub": "Procesos abiertos y adjudicados",
    "transp_audit_sub": "Supervisión y rendición de cuentas",
    "transp_env_sub": "Indicadores de sostenibilidad",
    "transp_docs_links": "Documentos y Enlaces",
    "descargar_datos_csv": "Descargar Datos CSV",
    "metro_official_site": "Empresa Metro de Bogotá · Sitio Oficial",
    "denuncia_channels": "Canales de Denuncia",
    "denuncia_standards": "La EMB observa los más altos estándares éticos (Banca Multilateral: BEI, CAF, BID, BIRF).",
    "iadb_online_form": "Formulario en línea (cuentame.iadb.org)",
    "hito_cierre": "Cierre Financiero",
    "hito_inicio": "Inicio Obra Civil",
    "hito_viaducto": "Viaducto 14km",
    "hito_rodaje": "Pruebas Rodaje",
    "hito_pasajeros": "Pruebas Pasajeros",
    "hito_apertura": "Apertura Comercial",
    "route_bosa": "Bosa (Patio Taller)",
    "route_calle72": "Calle 72",
    "route_kennedy": "Kennedy (Villavicencio)",
    "route_jimenez": "Av. Jiménez",
    "route_mayo": "Primero de Mayo",
    "route_marly": "Marly",
    "dash_p_taller": "P. Taller",
    "dash_viaducto": "Viaducto",
    "dash_intercambiador": "Intercambiador"
  },
  EN: {
    "transp_budget_sub": "Total investment: $16.27 trillion COP",
    "transp_bids_sub": "Open and awarded processes",
    "transp_audit_sub": "Supervision and accountability",
    "transp_env_sub": "Sustainability indicators",
    "transp_docs_links": "Documents and Links",
    "descargar_datos_csv": "Download CSV Data",
    "metro_official_site": "Bogotá Metro Company · Official Site",
    "denuncia_channels": "Report Channels",
    "denuncia_standards": "EMB observes the highest ethical standards (Multilateral Banking: EIB, CAF, IDB, IBRD).",
    "iadb_online_form": "Online Form (cuentame.iadb.org)",
    "hito_cierre": "Financial Close",
    "hito_inicio": "Civil Work Start",
    "hito_viaducto": "14km Viaduct",
    "hito_rodaje": "Towing Tests",
    "hito_pasajeros": "Passenger Tests",
    "hito_apertura": "Commercial Opening",
    "route_bosa": "Bosa (Yard & Workshop)",
    "route_calle72": "Calle 72",
    "route_kennedy": "Kennedy (Villavicencio)",
    "route_jimenez": "Jimenez Ave",
    "route_mayo": "Primero de Mayo",
    "route_marly": "Marly",
    "dash_p_taller": "Yard",
    "dash_viaducto": "Viaduct",
    "dash_intercambiador": "Interchange"
  },
  PT: {
    "transp_budget_sub": "Investimento total: $16,27 trilhões COP",
    "transp_bids_sub": "Processos abertos e adjudicados",
    "transp_audit_sub": "Supervisão e prestação de contas",
    "transp_env_sub": "Indicadores de sustentabilidade",
    "transp_docs_links": "Documentos e Links",
    "descargar_datos_csv": "Baixar Dados CSV",
    "metro_official_site": "Empresa Metro de Bogotá · Site Oficial",
    "denuncia_channels": "Canais de Denúncia",
    "denuncia_standards": "A EMB observa os mais altos padrões éticos (Banca Multilateral: BEI, CAF, BID, BIRD).",
    "iadb_online_form": "Formulário Online (cuentame.iadb.org)",
    "hito_cierre": "Fechamento Financeiro",
    "hito_inicio": "Início das Obras Civis",
    "hito_viaducto": "Viaduto de 14km",
    "hito_rodaje": "Testes de Rodagem",
    "hito_pasajeros": "Testes de Passageiros",
    "hito_apertura": "Abertura Comercial",
    "route_bosa": "Bosa (Pátio e Oficina)",
    "route_calle72": "Calle 72",
    "route_kennedy": "Kennedy (Villavicencio)",
    "route_jimenez": "Av. Jiménez",
    "route_mayo": "Primeiro de Maio",
    "route_marly": "Marly",
    "dash_p_taller": "Pátio",
    "dash_viaducto": "Viaduto",
    "dash_intercambiador": "Trevo"
  },
  ZH: {
    "transp_budget_sub": "总投资：16.27 万亿 哥伦比亚比索",
    "transp_bids_sub": "公开及中标流程",
    "transp_audit_sub": "监督与问责",
    "transp_env_sub": "可持续发展指标",
    "transp_docs_links": "文档和链接",
    "descargar_datos_csv": "下载 CSV 数据",
    "metro_official_site": "波哥大地铁公司 · 官方网站",
    "denuncia_channels": "举报渠道",
    "denuncia_standards": "波哥大地铁公司遵守最高道德标准（多边银行：欧洲投资银行、拉丁美洲开发银行、美洲开发银行、国际复兴开发银行）。",
    "iadb_online_form": "在线表格 (cuentame.iadb.org)",
    "hito_cierre": "融资闭合",
    "hito_inicio": "土建工程开工",
    "hito_viaducto": "14公里高架桥",
    "hito_rodaje": "试运行测试",
    "hito_pasajeros": "乘客测试",
    "hito_apertura": "商业开通",
    "route_bosa": "博萨 (车辆段与车间)",
    "route_calle72": "72街",
    "route_kennedy": "肯尼迪 (维拉维森西奥)",
    "route_jimenez": "希门尼斯大道",
    "route_mayo": "五月一日大道",
    "route_marly": "马利",
    "dash_p_taller": "车辆段",
    "dash_viaducto": "高架桥",
    "dash_intercambiador": "立交桥"
  }
};

Object.keys(newKeys).forEach(lang => {
  if (translations[lang]) {
    Object.assign(translations[lang], newKeys[lang]);
  }
});

fs.writeFileSync(transPath, JSON.stringify(translations, null, 2), 'utf8');
console.log('✅ translations.json updated.');

// 2. Update App.jsx to replace hardcoded strings
const appPath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(appPath, 'utf8');
if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
content = content.replace(/\r\n/g, '\n');

let changesMade = 0;
function replace(oldStr, newStr, label) {
  const normOld = oldStr.replace(/\r\n/g, '\n');
  const normNew = newStr.replace(/\r\n/g, '\n');
  if (content.includes(normOld)) {
    content = content.replace(normOld, normNew);
    changesMade++;
    console.log(`✅ [${changesMade}] ${label}`);
  } else {
    console.warn(`⚠️  NOT FOUND: ${label}`);
  }
}

// -- Refactor TransparenciaTab --
replace(
  `    { icon: DollarSign, color: '#B30000', title: 'Presupuesto y Ejecución', sub: 'Inversión total: $16.27 billones COP', items: [`,
  `    { icon: DollarSign, color: '#B30000', title: t("transp_budget_title"), sub: t("transp_budget_sub"), items: [`,
  'Budget title/sub translation'
);
replace(
  `    { icon: FileText, color: '#1565C0', title: t("transp_bids_title"), sub: 'Procesos abiertos y adjudicados', items: [`,
  `    { icon: FileText, color: '#1565C0', title: t("transp_bids_title"), sub: t("transp_bids_sub"), items: [`,
  'Bids sub translation'
);
replace(
  `    { icon: Eye, color: '#2D8B3C', title: t("transp_audit_title"), sub: 'Supervisión y rendición de cuentas', items: [`,
  `    { icon: Eye, color: '#2D8B3C', title: t("transp_audit_title"), sub: t("transp_audit_sub"), items: [`,
  'Audit sub translation'
);
replace(
  `    { icon: Leaf, color: '#FFD600', title: t("transp_env_title"), sub: 'Indicadores de sostenibilidad', items: [
      { label: 'Reducción CO₂/año', pct: 80, val: '24,000 T' },`,
  `    { icon: Leaf, color: '#FFD600', title: t("transp_env_title"), sub: t("transp_env_sub"), items: [
      { label: t("transp_env_co2"), pct: 80, val: '24,000 T' },`,
  'Env sub & Reducción CO2 translation'
);

replace(
  `  const HITOS = [
    { year: '2023', label: 'Cierre Financiero', done: true },
    { year: '2024', label: 'Inicio Obra Civil', done: true },
    { year: '2025', label: 'Viaducto 14km', done: true },
    { year: '2026', label: 'Pruebas Rodaje', done: true },
    { year: '2027', label: 'Pruebas Pasajeros', done: false },
    { year: '2028', label: 'Apertura Comercial', done: false },
  ];`,
  `  const HITOS = [
    { year: '2023', label: t("hito_cierre"), done: true },
    { year: '2024', label: t("hito_inicio"), done: true },
    { year: '2025', label: t("hito_viaducto"), done: true },
    { year: '2026', label: t("hito_rodaje"), done: true },
    { year: '2027', label: t("hito_pasajeros"), done: false },
    { year: '2028', label: t("hito_apertura"), done: false },
  ];`,
  'Hitos list labels translation'
);

replace(
  `<h3 className={\`font-black italic text-lg mb-5 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><Calendar size={20} className="text-[#B30000]" /> Cronograma de Hitos</h3>`,
  `<h3 className={\`font-black italic text-lg mb-5 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><Calendar size={20} className="text-[#B30000]" /> {t("transp_schedule_title")}</h3>`,
  'Cronograma title translation'
);

replace(
  `<h3 className={\`font-black italic text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>Documentos y Enlaces</h3>`,
  `<h3 className={\`font-black italic text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t("transp_docs_links")}</h3>`,
  'Docs and links title translation'
);

replace(
  `<Download size={18} className="text-[#B30000]" /> Descargar Reporte PDF`,
  `<Download size={18} className="text-[#B30000]" /> {t("descargar_reporte")}`,
  'Download PDF translation'
);

replace(
  `<Download size={18} className="text-[#1565C0]" /> Descargar Datos CSV`,
  `<Download size={18} className="text-[#1565C0]" /> {t("descargar_datos_csv")}`,
  'Download CSV translation'
);

replace(
  `<ExternalLink size={18} /> Empresa Metro de Bogotá · Sitio Oficial`,
  `<ExternalLink size={18} /> {t("metro_official_site")}`,
  'Site oficial translation'
);

replace(
  `<h3 className={\`font-black italic text-lg mb-4 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><ShieldCheck size={20} className="text-[#B30000]" /> Canales de Denuncia</h3>`,
  `<h3 className={\`font-black italic text-lg mb-4 flex items-center gap-2 \${dark ? 'text-white' : 'text-zinc-900'}\`}><ShieldCheck size={20} className="text-[#B30000]" /> {t("denuncia_channels")}</h3>`,
  'Canales de denuncia title translation'
);

replace(
  `<p className={\`text-xs font-medium mb-4 leading-relaxed \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>La EMB observa los más altos estándares éticos (Banca Multilateral: BEI, CAF, BID, BIRF).</p>`,
  `<p className={\`text-xs font-medium mb-4 leading-relaxed \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>{t("denuncia_standards")}</p>`,
  'Denuncia standards translation'
);

replace(
  `><ExternalLink size={18} /> Formulario en línea (cuentame.iadb.org)</a>`,
  `><ExternalLink size={18} /> {t("iadb_online_form")}</a>`,
  'Online form link translation'
);

// -- Refactor Dashboard routes & elements --
replace(
  `const RUTAS_IMPACTO = [
  { id: 'bosa-72', origen: 'Bosa (Patio Taller)', destino: 'Calle 72', bus: 85, metro: 27, ahorro: 58, co2: '0.8 kg' },
  { id: 'kennedy-centro', origen: 'Kennedy (Villavicencio)', destino: 'Av. Jiménez', bus: 50, metro: 15, ahorro: 35, co2: '0.5 kg' },
  { id: 'mayo-72', origen: 'Primero de Mayo', destino: 'Calle 72', bus: 65, metro: 18, ahorro: 47, co2: '0.7 kg' },
  { id: 'marly-72', origen: 'Marly', destino: 'Calle 72', bus: 25, metro: 6, ahorro: 19, co2: '0.3 kg' }
];`,
  `const RUTAS_IMPACTO = [
  { id: 'bosa-72', origen: 'route_bosa', destino: 'route_calle72', bus: 85, metro: 27, ahorro: 58, co2: '0.8 kg' },
  { id: 'kennedy-centro', origen: 'route_kennedy', destino: 'route_jimenez', bus: 50, metro: 15, ahorro: 35, co2: '0.5 kg' },
  { id: 'mayo-72', origen: 'route_mayo', destino: 'route_calle72', bus: 65, metro: 18, ahorro: 47, co2: '0.7 kg' },
  { id: 'marly-72', origen: 'route_marly', destino: 'route_calle72', bus: 25, metro: 6, ahorro: 19, co2: '0.3 kg' }
];`,
  'Dashboard impact routes keys refactoring'
);

// Now in JSX for DashboardTab where origin/destino are rendered:
// <span className="font-bold">{r.origen}</span>  ->  {t(r.origen)}
// Let's check lines 1170-1200 of App.jsx
replace(
  `              <span className={\`font-black text-sm block leading-tight truncate \${dark ? 'text-white' : 'text-zinc-900'}\`}>{r.origen}</span>`,
  `              <span className={\`font-black text-sm block leading-tight truncate \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t(r.origen)}</span>`,
  'Dashboard origin label translate'
);
replace(
  `              <span className={\`font-black text-sm block leading-tight truncate \${dark ? 'text-white' : 'text-zinc-900'}\`}>{r.destino}</span>`,
  `              <span className={\`font-black text-sm block leading-tight truncate \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t(r.destino)}</span>`,
  'Dashboard destination label translate'
);

// P. Taller, Viaducto, Intercambiador labels on Dashboard project progress bar
replace(
  `            <div className="text-left w-1/4">
              <span className={\`block font-bold \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>Bosa</span>
              <span>P. Taller (91%)</span>
            </div>
            <div className="text-center w-2/4">
              <span className={\`block font-bold \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>Caracas</span>
              <span>Viaducto (30%)</span>
            </div>
            <div className="text-right w-1/4">
              <span className={\`block font-bold \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>Calle 72</span>
              <span>Intercambiador (93%)</span>
            </div>`,
  `            <div className="text-left w-1/4">
              <span className={\`block font-bold \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>Bosa</span>
              <span>{t("dash_p_taller")} (91%)</span>
            </div>
            <div className="text-center w-2/4">
              <span className={\`block font-bold \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>Caracas</span>
              <span>{t("dash_viaducto")} (30%)</span>
            </div>
            <div className="text-right w-1/4">
              <span className={\`block font-bold \${dark ? 'text-zinc-400' : 'text-zinc-600'}\`}>Calle 72</span>
              <span>{t("dash_intercambiador")} (93%)</span>
            </div>`,
  'Dashboard progress labels translate'
);

fs.writeFileSync(appPath, '\uFEFF' + content, 'utf8');
console.log(`\n✨ Done! Total changes: ${changesMade}`);
