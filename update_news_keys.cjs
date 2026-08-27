#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'translations.json');
const translations = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const newsKeys = {
  ES: {
    "news.title_1": "¡Ya rueda el tren sobre el viaducto!",
    "news.desc_1": "Pruebas técnicas de rodaje del tren número 2 remolcado desde el patio taller de Bosa hasta la Estación 2, logrando 14 km de viaducto construido. Un hito histórico para la capital.",
    "news.title_2": "Impacto de movilidad en la Caracas",
    "news.desc_2": "Reducción de carriles y trancones severos por las obras del metro. Plan de Manejo de Tráfico activo a lo largo de toda la avenida central.",
    "news.title_3": "Alerta económica de comerciantes",
    "news.desc_3": "Comerciantes en Kennedy y la Calle 72 reportan afectaciones en ventas del 40% por el polvo y ruido de las demoliciones."
  },
  EN: {
    "news.title_1": "Train is now running on the viaduct!",
    "news.desc_1": "Technical testing of train number 2 towed from the Bosa yard to Station 2, covering 14 km of built viaduct. A historic milestone for the capital.",
    "news.title_2": "Mobility impact on the Caracas avenue",
    "news.desc_2": "Lane reductions and severe traffic jams due to metro works. Active Traffic Management Plan along the entire central avenue.",
    "news.title_3": "Economic alert from merchants",
    "news.desc_3": "Merchants in Kennedy and Calle 72 report a 40% drop in sales due to dust and noise from demolitions."
  },
  PT: {
    "news.title_1": "O trem já rola sobre o viaduto!",
    "news.desc_1": "Testes técnicos de rodagem do trem número 2 rebocado do pátio de Bosa até a Estação 2, percorrendo 14 km de viaduto construído. Um marco histórico.",
    "news.title_2": "Impacto de mobilidade na Caracas",
    "news.desc_2": "Redução de faixas e engarrafamentos severos devido às obras do metrô. Plano de Gestão de Tráfego ativo ao longo de toda a avenida central.",
    "news.title_3": "Alerta econômico de comerciantes",
    "news.desc_3": "Comerciantes em Kennedy e Calle 72 relatam quedas de 40% nas vendas devido a poeira e ruído das demolições."
  },
  ZH: {
    "news.title_1": "列车正在高架桥上运行！",
    "news.desc_1": "2号列车从博萨车场拖至2号站进行技术测试，覆盖14公里的已建高架桥。首都的历史性里程碑。",
    "news.title_2": "加拉加斯大道的交通影响",
    "news.desc_2": "地铁工程导致车道减少和严重拥堵。整条中央大道实施主动交通管理计划。",
    "news.title_3": "商户的经济警告",
    "news.desc_3": "由于拆除产生的灰尘和噪音，肯尼迪和72街的商户报告销售额下降了40%。"
  }
};

// Add keys to each language dictionary
Object.keys(newsKeys).forEach(lang => {
  if (translations[lang]) {
    Object.assign(translations[lang], newsKeys[lang]);
  }
});

fs.writeFileSync(filePath, JSON.stringify(translations, null, 2), 'utf8');
console.log('Successfully updated translations.json with news.title_X and news.desc_X keys.');
