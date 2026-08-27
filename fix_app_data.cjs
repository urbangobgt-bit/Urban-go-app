const fs = require('fs');
let content = fs.readFileSync('src/App.jsx', 'utf8');

// Apply specific fixes for STATIONS
content = content.replace(/const STATIONS = \[([\s\S]*?)\];/g, (match) => {
  let inner = match;
  inner = inner.replace(/t\("(.*?)"\)/g, '"$1"');
  return inner;
});

// Fix NEWS array
content = content.replace(/const NEWS = \[([\s\S]*?)\];/g, (match) => {
  let inner = match;
  inner = inner.replace(/t\("(.*?)"\)/g, '"$1"');
  // Revert back the ultima_hora literal template string injection if any
  inner = inner.replace(/\`🔴 \$\{t\("ultima_hora"\)\}\` : \`📰 \$\{t\("news_yesterday"\)\}\`/g, 
    "n.type === 'breaking' ? 'news_today' : 'news_yesterday'");
  return inner;
});

// Now update where they are USED.
// 1. In StationPopup (Map Container)
// Search for `s.loc` and replace with `t(s.loc)`
content = content.replace(/<span className="font-bold">\{s\.loc\}<\/span>/g, '<span className="font-bold">{t(s.loc)}</span>');
// Search for s.desc and replace with t(s.desc)
content = content.replace(/<p className="mt-3 text-sm text-zinc-300 leading-relaxed font-medium">\{s\.desc\}<\/p>/g, '<p className="mt-3 text-sm text-zinc-300 leading-relaxed font-medium">{t(s.desc)}</p>');

// 2. In NoticiasTab, NEWS is used. 
// We mapped titles and descs to keys like 'news_1_title'
// Wait, the news item rendering looks like {n.title}. Let's make it {t(n.title)}.
content = content.replace(/<h4 className=\{`font-black italic text-lg mb-2 leading-tight cursor-pointer hover:text-\[#B30000\] transition-colors flex-1 \$\{.*?dark \? 'text-white hover:text-\[#E53935\]' : 'text-zinc-900 hover:text-\[#B30000\]'.*?\}`\}>\{n\.title\}<\/h4>/gs, (match) => {
  return match.replace('{n.title}', '{t(n.title)}');
});

content = content.replace(/<p className=\{`text-xs leading-relaxed font-medium line-clamp-3 \$\{.*?dark \? 'text-zinc-400' : 'text-zinc-600'.*?\}`\}>\{n\.desc\}<\/p>/gs, (match) => {
  return match.replace('{n.desc}', '{t(n.desc)}');
});


fs.writeFileSync('src/App.jsx', content);
console.log('App.jsx data fixed!');
