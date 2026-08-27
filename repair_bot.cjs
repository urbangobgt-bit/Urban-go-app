#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// Remove BOM if present
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

// Normalize all CRLF to LF
content = content.replace(/\r\n/g, '\n');

// Find start boundary: getSystemPrompt or getSystemPrompt
const startTerm = '// ── SYSTEM PROMPT PARA METROBOT IA ──────────────────────────────';
const startIdx = content.indexOf(startTerm);

// Find end boundary: export default function App()
const endTerm = 'export default function App() {';
const endIdx = content.indexOf(endTerm);

if (startIdx === -1 || endIdx === -1) {
  console.error('Could not find start or end index in App.jsx for bot/notif section!');
  process.exit(1);
}

console.log(`Found startIdx: ${startIdx}, endIdx: ${endIdx}`);

// Let's build the new code block
const newBlock = `// ── SYSTEM PROMPT PARA METROBOT IA ──────────────────────────────
const getSystemPrompt = (lang, t) => {
  return \`Eres MetroBot, el asistente inteligente oficial de UrbanGo y la Primera Línea del Metro de Bogotá (PLMB). Tu rol es responder consultas ciudadanas y técnicas de forma precisa, moderna y empática.
Usa siempre estos datos verificados:
- Capacidad por tren: 1,800 pasajeros (36,000 a 72,000 pax/h/sentido).
- Frecuencia pico: 3 minutos (20 trenes/hora), reducible a 90 segundos con Puertas de Andén.
- Horarios de servicio: Regulados entre 5:30 AM y 23:00 PM.
- Cobertura: 16 estaciones desde Portal Américas hasta Calle 72.
- Tecnología: Conducción automatizada CBTC sin conductor, 100% eléctrica.
Responde de forma estructurada usando viñetas, emojis claros y tono servicial.

\${t('bot_system_prompt')}\`;
};

const BOT_ANSWERS = {
  ES: {
    avance: \`¡Con muchísimo gusto te informo! 😊\\n\\n📊 **Avance general:** 77.53% (corte mayo 2026)\\n\\n🏗️ **Hitos principales:**\\n- 🚇 14 km de viaducto construido\\n- 🚆 Tren N.° 2 en pruebas de rodaje\\n- 🏭 Patio Taller Bosa al 91%\\n- 🔄 Intercambiador Calle 72 al 93%\\n\\n¡Bogotá está muy cerca de tener su metro! 🚇❤️\`,
    tren: \`¡Qué alegría contarte esto! 🚇✨\\n\\n🚆 **Estado del material rodante:**\\n- Tren N.° 2 en pruebas de rodaje sobre el viaducto\\n- 30 trenes automáticos en total (fabricados por CRRC)\\n- Cada tren: 6-7 coches, 140 m de longitud, 1,800 pax\\n- Sistema 100% eléctrico con frenado regenerativo\\n\\n¡Un hito histórico para Bogotá!\`,
    estaciones: \`¡Con placer te cuento! 📍\\n\\n🗺️ **Las 16 estaciones de la Línea 1:**\\n- E1: Patio Taller Bosa\\n- E2: Av. Villavicencio\\n- E3: Av. Boyacá\\n- E4–E5: Américas\\n- E6: Américas/NQS\\n- E7: Av. Primero de Mayo\\n- E8: Puente Aranda\\n- E9: Ferrocarril\\n- E10–E11: Calle 1-3 / Caracas\\n- E12: Av. Jiménez\\n- E13: Calle 26\\n- E14: Calle 39\\n- E15: Calle 57\\n- E16: Intercambiador Calle 72\\n\\n🔗 Conexiones: NQS, Calle 26 y Calle 72\`,
    calle72: \`¡Claro que sí! 🏗️\\n\\n📍 **Intercambiador de la Calle 72 (E16):**\\n- Avance: **93%** ✅\\n- Tipo: Estación intermodal (Metro + TransMilenio)\\n- Demolición de estación TM: completada\\n- Ubicación: Barrios Unidos\\n\\n¡Es una de las estaciones más avanzadas del proyecto! 💪\`,
    apertura: \`📅 **Cronograma oficial:**\\n\\n- 2023: Cierre financiero completado\\n- 2024: Inicio obra civil principal\\n- 2026: Pruebas de rodaje (¡ya estamos aquí! 🎉)\\n- 2027: Pruebas con pasajeros\\n- **2028: Apertura comercial estimada**\\n\\nCon un avance del 77.53%, ¡la meta está cada vez más cerca! 🌆❤️\`,
    empleo: \`¡Qué buena iniciativa! 💼\\n\\n📋 **Oportunidades laborales:**\\n- 180 vacantes activas\\n- Áreas: Operación, Mantenimiento, Sistemas, Estaciones\\n- Desde bachilleres hasta profesionales\\n\\n🔗 **Cómo aplicar:**\\n1. Portal de Empleo de Bogotá: bogota.gov.co\\n2. Sección Empleo en esta app\\n\\n¡Te deseo mucho éxito! 🌐\`,
    caracas: \`😅 ¡Te entiendo perfectamente!\\n\\n🚧 **Cierres activos en Av. Caracas:**\\n- Calle 26: Cierre total por obras de pilotes\\n- Calle 39: Reducción a 1 carril (Teusaquillo)\\n- Calle 57: Desvío por Carrera 13\\n- Calle 72: Cierre parcial por demolición\\n\\n🛣️ **Rutas alternas recomendadas:**\\n- Carrera 10\\n- NQS (Carrera 30)\\n- Carrera 7 / 13\\n\\n¡Paciencia, el metro vale la pena! 🚗➡️🚇\`,
    horario: \`🕐 **Horarios de operación planificados:**\\n\\n- 🌅 Apertura: **5:30 AM**\\n- 🌙 Cierre: **23:00 PM**\\n- ⏱️ Frequencia pico: cada **3 minutos** (20 trenes/h)\\n- 🚀 Con Puertas de Andén: reducible a **90 segundos**\\n\\nOperación regulada los 7 días de la semana. 📅\`,
    cbtc: \`🤖 **Tecnología CBTC GoA4:**\\n\\n- Sistema de conducción 100% automatizada (sin conductor)\\n- Communication-Based Train Control (CBTC)\\n- Grado de Automatización 4 (GoA4) — el más alto\\n- 100% eléctrico · Cero emisiones directas\\n- Frenado regenerativo que devuelve energía a la red\\n\\n🌿 El metro más moderno de Latinoamérica. ⚡\`,
    capacidad: \`👥 **Capacidad del sistema:**\\n\\n- 🚇 Por tren: **1,800 pasajeros**\\n- ⏱️ Por hora/sentido: **36,000 a 72,000 pax**\\n- 📊 Estimado diario: **800,000–1,000,000 pasajeros**\\n- 🚆 Flota: 30 trenes de 6-7 coches cada uno\\n\\n¡Suficiente para transformar la movilidad de Bogotá! 🏙️\`,
    costo: \`💰 **Inversión del proyecto:**\\n\\n- Presupuesto total: **$16.27 billones COP**\\n- Fuentes: Nación + Distrito + Banca Multilateral\\n- Financiadores: BID, CAF, BEI, BIRF\\n\\n📊 **Distribución:**\\n- Infraestructura civil: 62%\\n- Material rodante: 18%\\n- Sistemas y tecnología: 12%\\n- Gestión y social: 8%\\n\\nTodo bajo supervisión de la banca multilateral. 🏦\`,
    fallback: \`No entendí tu pregunta del todo. Escríbeme sobre avance de obra, estaciones, empleo o cierres viales.\`
  },
  EN: {
    avance: \`I'm happy to inform you! 😊\\n\\n📊 **Overall progress:** 77.53% (cut-off May 2026)\\n\\n🏗️ **Key milestones:**\\n- 🚇 14 km of viaduct built\\n- 🚆 Train N.° 2 in test runs\\n- 🏭 Bosa Yard at 91%\\n- 🔄 Calle 72 Interchange at 93%\\n\\nBogotá is very close to having its metro! 🚇❤️\`,
    tren: \`Great news! 🚇✨\\n\\n🚆 **Rolling stock status:**\\n- Train N.° 2 in technical test runs on the viaduct\\n- 30 automatic trains in total (manufactured by CRRC)\\n- Each train: 6-7 cars, 140 m long, 1,800 pax\\n- 100% electric system with regenerative braking\\n\\nA historic milestone for Bogotá!\`,
    estaciones: \`With pleasure I tell you! 📍\\n\\n🗺️ **The 16 stations of Line 1:**\\n- E1: Bosa Yard\\n- E2: Av. Villavicencio\\n- E3: Av. Boyacá\\n- E4–E5: Américas\\n- E6: Américas/NQS\\n- E7: Av. Primero de Mayo\\n- E8: Puente Aranda\\n- E9: Ferrocarril\\n- E10–E11: Calle 1-3 / Caracas\\n- E12: Av. Jiménez\\n- E13: Calle 26\\n- E14: Calle 39\\n- E15: Calle 57\\n- E16: Calle 72 Interchange\\n\\n🔗 Connections: NQS, Calle 26, and Calle 72\`,
    calle72: \`Sure! 🏗️\\n\\n📍 **Calle 72 Interchange (E16):**\\n- Progress: **93%** ✅\\n- Type: Intermodal station (Metro + TransMilenio)\\n- TM station demolition: completed\\n- Location: Barrios Unidos\\n\\nIt is one of the most advanced stations of the project! 💪\`,
    apertura: \`📅 **Official Schedule:**\\n\\n- 2023: Financial closure completed\\n- 2024: Start of main civil works\\n- 2026: Test runs (we are here! 🎉)\\n- 2027: Passenger tests\\n- **2028: Estimated commercial opening**\\n\\nWith 77.53% progress, the goal is getting closer! 🌆❤️\`,
    empleo: \`Great initiative! 💼\\n\\n📋 **Job opportunities:**\\n- 180 active vacancies\\n- Areas: Operations, Maintenance, Systems, Stations\\n- From high school graduates to professionals\\n\\n🔗 **How to apply:**\\n1. Bogotá Job Portal: bogota.gov.co\\n2. Job section in this app\\n\\nWish you the best of luck! 🌐\`,
    caracas: \`😅 I completely understand!\\n\\n🚧 **Active closures on Av. Caracas:**\\n- Calle 26: Full closure due to piling works\\n- Calle 39: Reduced to 1 lane (Teusaquillo)\\n- Calle 57: Detour via Carrera 13\\n- Calle 72: Partial closure due to demolition\\n\\n de la Caracas.\\n\\n de desvíos:\\n- Carrera 10\\n- NQS (Carrera 30)\\n- Carrera 7 / 13\\n\\nPatience, the metro is worth it! 🚗➡️🚇\`,
    horario: \`🕐 **Planned operating hours:**\\n\\n- 🌅 Opening: **5:30 AM**\\n- 🌙 Closing: **23:00 PM**\\n- ⏱️ Peak frequency: every **3 minutes** (20 trains/h)\\n- 🚀 With platform screen doors: reducible to **90 seconds**\\n\\nRegulated operation 7 days a week. 📅\`,
    cbtc: \`🤖 **CBTC GoA4 Technology:**\\n\\n- 100% automated driverless system\\n- Communication-Based Train Control (CBTC)\\n- Grade of Automation 4 (GoA4) — highest standard\\n- 100% electric · Zero direct emissions\\n- Regenerative braking system returning energy to grid\\n\\n🌿 The most modern metro in Latin America. ⚡\`,
    capacidad: \`👥 **System capacity:**\\n\\n- 🚇 Per train: **1,800 passengers**\\n- ⏱️ Per hour/direction: **36,000 to 72,000 pax**\\n- 📊 Daily estimate: **800,000–1,000,000 passengers**\\n- 🚆 Fleet: 30 trains of 6-7 cars each\\n\\nEnough to transform Bogotá's mobility! 🏙️\`,
    costo: \`💰 **Project investment:**\\n\\n- Total budget: **$16.27 billion COP**\\n- Sources: Nation + District + Multilateral Banks\\n- Funders: IDB, CAF, EIB, IBRD\\n\\n📊 **Distribution:**\\n- Civil infrastructure: 62%\\n- Rolling stock: 18%\\n- Systems and technology: 12%\\n- Management & social: 8%\\n\\nAll under multilateral bank supervision. 🏦\`,
    fallback: \`I didn't fully understand your question. Write me about progress, stations, jobs, or road closures.\`
  },
  PT: {
    avance: \`Com muito prazer te informo! 😊\\n\\n📊 **Avanço geral:** 77.53% (corte em maio de 2026)\\n\\n🏗️ **Principais marcos:**\\n- 🚇 14 km de viaduto construído\\n- 🚆 Trem N.° 2 em testes de rodagem\\n- 🏭 Pátio de Oficinas Bosa a 91%\\n- 🔄 Trevo da Calle 72 a 93%\\n\\nBogotá está muito perto de ter seu metrô! 🚇❤️\`,
    tren: \`Que alegria te contar isso! 🚇✨\\n\\n🚆 **Status do material rodante:**\\n- Trem N.° 2 em testes técnicos no viaduto\\n- 30 trens automáticos no total (fabricados pela CRRC)\\n- Cada trem: 6-7 vagões, 140 m de comprimento, 1.800 pax\\n- Sistema 100% elétrico com frenagem regenerativa\\n\\nUm marco histórico para Bogotá!\`,
    estaciones: \`Com prazer te conto! 📍\\n\\n🗺️ **As 16 estações da Linha 1:**\\n- E1: Pátio Bosa\\n- E2: Av. Villavicencio\\n- E3: Av. Boyacá\\n- E4–E5: Américas\\n- E6: Américas/NQS\\n- E7: Av. Primeiro de Mayo\\n- E8: Puente Aranda\\n- E9: Ferrocarril\\n- E10–E11: Calle 1-3 / Caracas\\n- E12: Av. Jiménez\\n- E13: Calle 26\\n- E14: Calle 39\\n- E15: Calle 57\\n- E16: Trevo da Calle 72\\n\\n🔗 Conexões: NQS, Calle 26 e Calle 72\`,
    calle72: \`Com certeza! 🏗️\\n\\n📍 **Trevo da Calle 72 (E16):**\\n- Avanço: **93%** ✅\\n- Tipo: Estação intermodal (Metrô + TransMilenio)\\n- Demolição da estação TM: concluída\\n- Localização: Barrios Unidos\\n\\nÉ uma das estações mais avançadas do projeto! 💪\`,
    apertura: \`📅 **Cronograma oficial:**\\n\\n- 2023: Fechamento financeiro concluído\\n- 2024: Início das obras civis principais\\n- 2026: Testes de rodagem (já estamos aqui! 🎉)\\n- 2027: Testes com passageiros\\n- **2028: Abertura comercial estimada**\\n\\nCom 77.53% de avanço, a meta está cada vez mais próxima! 🌆❤️\`,
    empleo: \`Que boa iniciativa! 💼\\n\\n📋 **Oportunidades de trabalho:**\\n- 180 vagas ativas\\n- Áreas: Operação, Manutenção, Sistemas, Estações\\n- De graduados do ensino médio a profissionais\\n\\n🔗 **Como se candidatar:**\\n1. Portal de Empregos de Bogotá: bogota.gov.co\\n2. Seção de Empregos neste app\\n\\nTe desejo muito sucesso! 🌐\`,
    caracas: \`😅 Eu te entendo perfeitamente!\\n\\n🚧 **Bloqueios ativos na Av. Caracas:**\\n- Calle 26: Fechamento total por obras de estacas\\n- Calle 39: Redução para 1 faixa (Teusaquillo)\\n- Calle 57: Desvio pela Carrera 13\\n- Calle 72: Fechamento parcial por demolição\\n\\n de desvios:\\n- Carrera 10\\n- NQS (Carrera 30)\\n- Carrera 7 / 13\\n\\nPaciência, o metrô vale a pena! 🚗➡️🚇\`,
    horario: \`🕐 **Horários de funcionamento planejados:**\\n\\n- 🌅 Abertura: **5:30 AM**\\n- 🌙 Fechamento: **23:00 PM**\\n- ⏱️ Frequência de pico: a cada **3 minutos** (20 trens/h)\\n- 🚀 Com portas de plataforma: reduzível para **90 segundos**\\n\\nOperação regulada 7 dias por semana. 📅\`,
    cbtc: \`🤖 **Tecnologia CBTC GoA4:**\\n\\n- Sistema de condução 100% automatizado sem condutor\\n- Communication-Based Train Control (CBTC)\\n- Grau de Automação 4 (GoA4) — o mais alto padrão\\n- 100% elétrico · Zero emissões diretas\\n- Sistema de frenagem regenerativa que devolve energia à rede\\n\\n🌿 O metrô mais moderno da América Latina. ⚡\`,
    capacidad: \`👥 **Capacidade do sistema:**\\n\\n- 🚇 Por trem: **1.800 passageiros**\\n- ⏱️ Por hora/sentido: **36.000 a 72.000 pax**\\n- 📊 Estimativa diária: **800.000–1.000.000 passageiros**\\n- 🚆 Frota: 30 trenes de 6-7 vagões cada\\n\\nSuficiente para transformar a mobilidade de Bogotá! 🏙️\`,
    costo: \`💰 **Investimento do projeto:**\\n\\n- Orçamento total: **$16.27 bilhões COP**\\n- Fontes: Nação + Distrito + Bancos Multilaterais\\n- Financiadores: BID, CAF, BEI, BIRD\\n\\n📊 **Distribuição:**\\n- Infraestrutura civil: 62%\\n- Material rodante: 18%\\n- Sistemas e tecnologia: 12%\\n- Gestão & social: 8%\\n\\nTudo sob supervisão de banco multilateral. 🏦\`,
    fallback: \`Não entendi totalmente sua pergunta. Pergunte-me sobre o avanço, estações, vagas ou bloqueios.\`
  },
  ZH: {
    avance: \`我非常高兴为您提供信息！😊\\n\\n📊 **总体进展:** 77.53% (截至2026年5月)\\n\\n🏗️ **主要里程碑:**\\n- 🚇 建成高架桥14公里\\n- 🚆 2号列车进行试运行测试\\n- 🏭 博萨车场进度达91%\\n- 🔄 第72街立交桥进度达93%\\n\\n波哥大非常接近拥有自己的地铁！🚇❤️\`,
    tren: \`非常高兴告诉您这个消息！🚇✨\\n\\n🚆 **机车车辆状态:**\\n- 2号列车在高架桥上进行技术试运行测试\\n- 总共30列自动驾驶列车（由中车制造）\\n- 每列车: 6-7节车厢，长度140米，载客量1800人\\n- 100%纯电系统，具备再生制动功能\\n\\n波哥大的历史性里程碑！\`,
    estaciones: \`很高兴为您解答！📍\\n\\n🗺️ **一号线16个车站:**\\n- E1: 博萨车场\\n- E2: Av. Villavicencio\\n- E3: Av. Boyacá\\n- E4–E5: Américas\\n- E6: Américas/NQS\\n- E7: Av. Primero de Mayo\\n- E8: Puente Aranda\\n- E9: Ferrocarril\\n- E10–E11: Calle 1-3 / Caracas\\n- E12: Av. Jiménez\\n- E13: Calle 26\\n- E14: Calle 39\\n- E15: Calle 57\\n- E16: 第72街立交桥\\n\\n🔗 换乘站: NQS、Calle 26 和 Calle 72\`,
    calle72: \`当然可以！🏗️\\n\\n📍 **第72街立交桥 (E16):**\\n- 进展: **93%** ✅\\n- 类型: 多式联运车站 (地铁 + 快速公交TM)\\n- TM公交站拆除: 已完成\\n- 位置: Barrios Unidos\\n\\n这是该项目中最先进的车站之一！💪\`,
    apertura: \`📅 **官方时间表:**\\n\\n- 2023年: 完成融资闭环\\n- 2024年: 启动主要土木工程\\n- 2026年: 试运行测试 (我们已经在这里了！🎉)\\n- 2027年: 乘客测试\\n- **2028年: 预计商业运营开通**\\n\\n随着77.53%的进展，目标越来越近了！🌆❤️\`,
    empleo: \`非常棒的想法！💼\\n\\n📋 **就业机会:**\\n- 180个活跃空缺职位\\n- 领域: 运营、维护、系统、车站\\n- 从高中毕业生到专业人员\\n\\n🔗 **如何申请:**\\n1. 波哥大就业门户网站: bogota.gov.co\\n2. 本应用中的就业板块\\n\\n祝您成功！🌐\`,
    caracas: \`😅 我完全理解！\\n\\n🚧 **加拉加斯大道的活跃封闭段:**\\n- 第26街: 因打桩工程全线封闭\\n- 第39街: 缩减为1车道 (Teusaquillo)\\n- 第57街: 通过Carrera 13绕行\\n- 第72街: 因拆除工作部分封闭\\n\\n🛣️ **建议替代路线:**\\n- Carrera 10\\n- NQS (Carrera 30)\\n- Carrera 7 / 13\\n\\n耐心点，地铁是值得的！🚗➡️🚇\`,
    horario: \`🕐 **规划的运营时间:**\\n\\n- 🌅 开站时间: **5:30 AM**\\n- 🌙 闭站时间: **23:00 PM**\\n- ⏱️ 高峰发车间隔: 每 **3分钟** (20列车/小时)\\n- 🚀 配备站台屏蔽门后: 可缩短至 **90秒**\\n\\n每周7天规范运营。📅\`,
    cbtc: \`🤖 **CBTC GoA4 技术:**\\n\\n- 100%全自动无人驾驶系统\\n- 基于通信的列车控制系统 (CBTC)\\n- 自动驾驶等级4级 (GoA4) —— 最高标准\\n- 100%纯电运行 · 零直接排放\\n- 再生制动系统可将电能反馈回电网\\n\\n🌿 拉美最现代化的地铁。⚡\`,
    capacidad: \`👥 **系统运力:**\\n\\n- 🚇 每列车: **1,800名乘客**\\n- ⏱️ 每小时单向运力: **36,000至72,000人次**\\n- 📊 预估每日客流量: **800,000–1,000,000人次**\\n- 🚆 舰队: 30列车，每列6-7节车厢\\n\\n足够彻底改变波哥大的出行状况！🏙️\`,
    costo: \`💰 **项目投资:**\\n\\n- 总预算: **16.27万亿哥伦比亚比索 (COP)**\\n- 资金来源: 国家 + 地区 + 多边开发银行\\n- 出资方: 美洲开发银行(BID)、拉美开发银行(CAF)、欧洲投资银行(BEI)、世界银行(BIRF)\\n\\n📊 **分配比例:**\\n- 土木基础设施: 62%\\n- 机车车辆: 18%\\n- 系统与技术: 12%\\n- 管理与社会: 8%\\n\\n全部在多边银行监管下进行。🏦\`,
    fallback: \`我没有完全理解您的问题。请向我咨询进度、车站、就业或封路相关的问题。\`
  }
};

const callMetroAI = async (prompt, lang, t) => {
  const low = prompt.toLowerCase();
  const lCode = (lang || 'ES').toUpperCase();
  const langKey = lCode === 'ZH' ? 'ZH' : lCode === 'PT' ? 'PT' : lCode === 'EN' ? 'EN' : 'ES';
  
  // 1. Estaciones específicas
  const st = STATIONS.find(s => 
    low.includes(s.name.toLowerCase()) || 
    low.includes(s.code.toLowerCase()) || 
    (low.includes('calle 72') && s.code === 'E16') || 
    (low.includes('bosa') && s.code === 'E1')
  );
  if (st) {
    const progressLabel = t('dash_avance') || 'Avance:';
    const statusLabel = st.status;
    return \`📍 **\${st.name}**\\n\\n- 📌 \${t('settings_localidad') || 'Localidad'}: \${st.loc}\\n- 🏗️ \${t('sidebar_estado') || 'Estado'}: **\${statusLabel}**\\n- 📊 \${progressLabel} **\${st.progress}**\\n\\n\${st.desc}\\n\\n\${t('bot_sug_estaciones') ? '🗺️' : '🗺️'}\`;
  }

  // 2. Noticias
  if (low.includes('noticia') || low.includes('novedad') || low.includes('último') || low.includes('hoy') || low.includes('news') || low.includes('today') || low.includes('notícia') || low.includes('hoje')) {
    const breaking = NEWS.find(n => n.type === 'breaking');
    if (breaking) {
      return \`📰 **\${t('ultima_hora') || 'Última hora'}:**\\n\\n**"\${breaking.title}"**\\n\\n\${breaking.desc}\\n\\n📅 \${breaking.date} · \${t('fecha_publicacion') || 'Fuente'}: \${breaking.source}\`;
    }
  }

  // 3. Saludo
  if (low.includes('hola') || low.includes('hello') || low.includes('olá') || low.includes('ola') || low.includes('你好') || low.includes('hi') || low.includes('hey') || low.includes('saludos') || low.includes('bom dia') || low.includes('boa tarde')) {
    return t('bot_welcome');
  }

  // 4. Fallback matches mapped to BOT_ANSWERS key
  const matchMap = [
    { keys: ['avance', 'progreso', 'porcentaje', 'cuánto', 'progress', 'percentage', 'progresso', 'porcentagem', '进度', '百分比'], id: 'avance' },
    { keys: ['tren', 'prueba', 'rodaje', 'circula', 'vagón', 'train', 'test', 'wagon', 'trem', 'vagão', '列车', '测试', '车厢'], id: 'tren' },
    { keys: ['estación', 'estaciones', 'cuántas', 'línea', 'ruta', 'recorrido', 'station', 'stations', 'line', 'route', 'estação', 'estações', 'linha', '车站', '路线'], id: 'estaciones' },
    { keys: ['calle 72', 'intercambiador', '72'], id: 'calle72' },
    { keys: ['apertura', 'inauguración', 'cuándo', 'abre', '2028', 'opening', 'when', 'open', 'inauguração', 'quando', '开通', '时间'], id: 'apertura' },
    { keys: ['empleo', 'trabajo', 'vacante', 'cargo', 'aplicar', 'job', 'jobs', 'vacancy', 'apply', 'work', 'emprego', 'trabalho', 'vaga', 'candidatar', '就业', '工作', '岗位', '申请'], id: 'empleo' },
    { keys: ['caracas', 'cierre', 'vial', 'desvío', 'tráfico', 'closure', 'detour', 'traffic', 'fechamento', 'desvio', 'tráfego', '加拉加斯', '封闭', '绕行', '交通'], id: 'caracas' },
    { keys: ['horario', 'hora', 'servicio', 'funciona', 'abierto', 'schedule', 'hours', 'time', 'service', 'funcionamento', '运营时间', '时间'], id: 'horario' },
    { keys: ['cbtc', 'conductor', 'tecnología', 'automático', 'automatizado', 'goa4', 'driverless', 'technology', 'automatic', 'tecnologia', '无驾驶员', '自动驾驶', '技术'], id: 'cbtc' },
    { keys: ['capacidad', 'pasajeros', 'cuántos', 'personas', 'capacity', 'passengers', 'people', 'capacidade', 'passageiros', 'pessoas', '容量', '载客量', '人数'], id: 'capacidad' },
    { keys: ['costo', 'precio', 'presupuesto', 'inversión', 'billones', 'cost', 'price', 'budget', 'investment', 'billions', 'preço', 'investimento', 'bilhões', '成本', '造价', '预算', '投资'], id: 'costo' },
  ];

  const matched = matchMap.find(m => m.keys.some(k => low.includes(k)));
  if (matched && BOT_ANSWERS[langKey]?.[matched.id]) {
    return BOT_ANSWERS[langKey][matched.id];
  }

  return BOT_ANSWERS[langKey]?.fallback || BOT_ANSWERS['ES'].fallback;
};

const NOTIF_ITEMS = [
  {
    id: 1,
    type: 'alerta-vial',
    localidad: 'Teusaquillo',
    targetSection: 'estado',
    badge: '🚨 Alerta Vial',
    time: 'Hace 10 min',
    text: 'Cierre total en Av. Caracas entre Calle 26–39 por avance del viaducto.',
    extra: 'Use rutas alternas: Carrera 10 · NQS',
    colorClass: 'bg-[#B30000]',
    badgeBg: 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300',
    cardBg: 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800/40'
  },
  {
    id: 2,
    type: 'alerta-vial',
    localidad: 'Caracas/Chapinero',
    targetSection: 'mapa',
    badge: '🚧 Alerta Vial',
    time: 'Hace 25 min',
    text: 'Demolición en Calle 72: acceso restringido en zona norte de la Caracas.',
    extra: '',
    colorClass: 'bg-[#E65100]',
    badgeBg: 'bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300',
    cardBg: 'bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800/40'
  },
  {
    id: 3,
    type: 'avance-obra',
    localidad: 'Caracas/Chapinero',
    targetSection: 'estado',
    badge: '📊 Avance de Obra',
    time: 'Hoy 9:00 AM',
    text: 'Hito alcanzado: Intercambiador Calle 72 supera el 93% de avance general.',
    extra: '',
    colorClass: 'bg-[#2D8B3C]',
    badgeBg: 'bg-green-100 text-green-700 dark:bg-green-900/60 dark:text-green-300',
    cardBg: 'bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800/40'
  },
  {
    id: 4,
    type: 'oficial',
    localidad: 'Todas',
    targetSection: 'noticias',
    badge: '🏛️ Oficial EMB',
    time: 'Ayer',
    text: '180 nuevas vacantes habilitadas por el Distrito. ¡Postúlate ahora!',
    extra: '',
    colorClass: 'bg-[#1565C0]',
    badgeBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
    cardBg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800/40'
  }
];

`;

const repairedContent = content.substring(0, startIdx) + newBlock + content.substring(endIdx);
fs.writeFileSync(filePath, '\uFEFF' + repairedContent, 'utf8');
console.log('App.jsx repaired and translated bot answers successfully!');
