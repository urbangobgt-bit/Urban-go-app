const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'translations.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const keysToAdd = {
  ES: {
    card_balance: "Saldo de Tarjeta",
    card_balance_sub: "Metro Bogotá",
    profile_title_1: "Perfil y",
    profile_title_2: "Ajustes"
  },
  EN: {
    card_balance: "Card Balance",
    card_balance_sub: "Bogotá Metro",
    profile_title_1: "Profile &",
    profile_title_2: "Settings"
  },
  PT: {
    card_balance: "Saldo do Cartão",
    card_balance_sub: "Metrô Bogotá",
    profile_title_1: "Perfil e",
    profile_title_2: "Configurações"
  },
  ZH: {
    card_balance: "卡片余额",
    card_balance_sub: "波哥大地铁",
    profile_title_1: "个人资料和",
    profile_title_2: "设置"
  }
};

for (const lang of Object.keys(data)) {
  if (keysToAdd[lang]) {
    Object.assign(data[lang], keysToAdd[lang]);
  }
}

fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
console.log('Translations updated successfully');
