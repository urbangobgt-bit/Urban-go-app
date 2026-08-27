#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');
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

// 1. Add SaldoCard entry to desktop sidebar nav array
replace(
  `                    { tab: 'transparencia', icon: <ShieldCheck size={18} />, label: t('sidebar_transparencia') },
                    { tab: 'perfil',    icon: <User size={18} />,          label: t('sidebar_perfil') },`,
  `                    { tab: 'transparencia', icon: <ShieldCheck size={18} />, label: t('sidebar_transparencia') },
                    { tab: 'saldo',     icon: <CreditCard size={18} />,    label: t('saldo_title') },
                    { tab: 'perfil',    icon: <User size={18} />,          label: t('sidebar_perfil') },`,
  'Add Saldo to desktop sidebar nav array'
);

fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
console.log(`\n✨ Done! Total changes: ${changesMade}`);
