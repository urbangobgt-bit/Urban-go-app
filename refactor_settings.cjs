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

// 1. Add isSettingsOpen state next to other header states
replace(
  `  const [readNotifs, setReadNotifs] = useState(new Set());
  const [searchResults, setSearchResults] = useState([]);`,
  `  const [readNotifs, setReadNotifs] = useState(new Set());
  const [searchResults, setSearchResults] = useState([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);`,
  'Add isSettingsOpen state'
);

// 2. Add settings button to header, next to Bell button
replace(
  `                  <button onClick={() => setIsNotifOpen(!isNotifOpen)} className={\`w-10 h-10 flex items-center justify-center rounded-full transition-all shadow-sm relative \${dark ? 'bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-200'}\`}>
                    <Bell size={18} />
                    {NOTIF_ITEMS.filter(n => !readNotifs.has(n.id)).length > 0 && (
                      <span className={\`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-[#B30000] text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 animate-pulse badge-glow \${dark ? 'border-zinc-800' : 'border-zinc-100'}\`}>
                        {NOTIF_ITEMS.filter(n => !readNotifs.has(n.id)).length}
                      </span>
                    )}
                  </button>`,
  `                  <button onClick={() => setIsNotifOpen(!isNotifOpen)} className={\`w-10 h-10 flex items-center justify-center rounded-full transition-all shadow-sm relative \${dark ? 'bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-200'}\`}>
                    <Bell size={18} />
                    {NOTIF_ITEMS.filter(n => !readNotifs.has(n.id)).length > 0 && (
                      <span className={\`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-[#B30000] text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 animate-pulse badge-glow \${dark ? 'border-zinc-800' : 'border-zinc-100'}\`}>
                        {NOTIF_ITEMS.filter(n => !readNotifs.has(n.id)).length}
                      </span>
                    )}
                  </button>
                  <button onClick={() => setIsSettingsOpen(true)} className={\`w-10 h-10 flex items-center justify-center rounded-full transition-all shadow-sm \${dark ? 'bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-200'}\`}><Settings size={18} /></button>`,
  'Add Settings button next to Bell button'
);

// 3. Render SettingsModal at the bottom of the main layout, under DetailModal
replace(
  `                <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} dark={dark} />
                {detailItem && <DetailModal item={detailItem} onClose={() => setDetailItem(null)} onSave={toggleSave} onShare={shareLink} saved={savedItems} dark={dark} />}`,
  `                <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} dark={dark} />
                {detailItem && <DetailModal item={detailItem} onClose={() => setDetailItem(null)} onSave={toggleSave} onShare={shareLink} saved={savedItems} dark={dark} />}
                <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} dark={dark} user={user} onNavigate={setCurrentTab} />`,
  'Render SettingsModal component'
);

fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
console.log(`\n✨ Done! Total changes: ${changesMade}`);
