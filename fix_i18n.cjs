#!/usr/bin/env node
// fix_i18n.cjs — Applies all 3 corrections in one pass
const fs = require('fs');
const path = require('path');

// ─────────────────────────────────────────────────────────────
// 1. App.jsx  ─ multiple targeted patches
// ─────────────────────────────────────────────────────────────
const appPath = path.join(__dirname, 'src', 'App.jsx');
let app = fs.readFileSync(appPath, 'utf8');
if (app.charCodeAt(0) === 0xFEFF) app = app.slice(1);
app = app.replace(/\r\n/g, '\n');

let changes = 0;
function patch(oldStr, newStr, label) {
  const n = oldStr.replace(/\r\n/g, '\n');
  if (app.includes(n)) {
    app = app.replace(n, newStr.replace(/\r\n/g, '\n'));
    changes++;
    console.log(`  ✅ [${changes}] ${label}`);
  } else {
    console.warn(`  ⚠️  NOT FOUND: ${label}`);
  }
}

console.log('\n─── App.jsx patches ───');

// ── Fix A: news titles/descs go through t()
// Hero card title rendering
patch(
  `                  <h3 className={\`font-black italic text-2xl mb-3 leading-tight \${
                    dark ? 'text-white' : 'text-zinc-900'
                  }\`}>{hero.title}</h3>
                  <p className={\`text-sm font-medium leading-relaxed line-clamp-3 \${
                    dark ? 'text-zinc-400' : 'text-zinc-600'
                  }\`}>{hero.desc}</p>`,
  `                  <h3 className={\`font-black italic text-2xl mb-3 leading-tight \${
                    dark ? 'text-white' : 'text-zinc-900'
                  }\`}>{t(hero.title)}</h3>
                  <p className={\`text-sm font-medium leading-relaxed line-clamp-3 \${
                    dark ? 'text-zinc-400' : 'text-zinc-600'
                  }\`}>{t(hero.desc)}</p>`,
  'Hero: use t(hero.title) and t(hero.desc)'
);

// NewsCard title/desc rendering
patch(
  `        <h4 className={\`font-black italic text-base leading-tight line-clamp-2 \${
          dark ? 'text-white' : 'text-zinc-900'
        }\`}>{n.title}</h4>
        <p className={\`text-xs font-medium leading-relaxed line-clamp-2 mt-1 \${
          dark ? 'text-zinc-400' : 'text-zinc-600'
        }\`}>{n.desc}</p>`,
  `        <h4 className={\`font-black italic text-base leading-tight line-clamp-2 \${
          dark ? 'text-white' : 'text-zinc-900'
        }\`}>{t(n.title)}</h4>
        <p className={\`text-xs font-medium leading-relaxed line-clamp-2 mt-1 \${
          dark ? 'text-zinc-400' : 'text-zinc-600'
        }\`}>{t(n.desc)}</p>`,
  'NewsCard: use t(n.title) and t(n.desc)'
);

// NewsCard component: needs t from useI18n — it's a const arrow that has no hook currently
// Let's convert it to use a hook. First let's find the pattern.
patch(
  `const NewsCard = ({ n, saved, onSave, onShare, onShowDetail, dark }) => (`,
  `const NewsCard = ({ n, saved, onSave, onShare, onShowDetail, dark }) => {
  const { t } = useI18n();
  return (`,
  'NewsCard: add useI18n hook + return('
);

// Close the arrow function properly – find the closing )  after the JSX
// We need to add }; after the closing ); of NewsCard
// The component ends with: );   then an empty line. Let's use a specific landmark.
patch(
  `          </button>
          <button
            onClick={onShare}
            className={\`p-1.5 rounded-xl border shadow-sm active:scale-95 transition-transform \${
              dark ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-900'
            }\`}
          ><Share2 size={13} /></button>
        </div>
      </div>
    </div>
  </div>
);`,
  `          </button>
          <button
            onClick={onShare}
            className={\`p-1.5 rounded-xl border shadow-sm active:scale-95 transition-transform \${
              dark ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-900'
            }\`}
          ><Share2 size={13} /></button>
        </div>
      </div>
    </div>
  </div>
  );
};`,
  'NewsCard: close converted function body with ); };'
);

// ── Fix B: Remove 'transparencia' from desktop sidebar nav array
patch(
  `                    { tab: 'transparencia', icon: <ShieldCheck size={18} />, label: t('sidebar_transparencia') },
                    { tab: 'saldo',     icon: <CreditCard size={18} />,    label: t('saldo_title') },`,
  `                    { tab: 'saldo',     icon: <CreditCard size={18} />,    label: t('saldo_title') },`,
  'Remove transparencia from desktop sidebar nav'
);

// ── Fix C: Remove transparencia from mobile bottom nav
patch(
  `                  <NavBtn dark={dark} icon={<ShieldCheck size={22} />}   label={t('mobile_transp')}  active={currentTab === 'transparencia'} onClick={() => setCurrentTab('transparencia')} />
                  <NavBtn dark={dark} icon={<User size={22} />}          label={t('mobile_perfil')}   active={currentTab === 'perfil'}    onClick={() => setCurrentTab('perfil')} />`,
  `                  <NavBtn dark={dark} icon={<User size={22} />}          label={t('mobile_perfil')}   active={currentTab === 'perfil'}    onClick={() => setCurrentTab('perfil')} />`,
  'Remove transparencia from mobile bottom nav'
);

fs.writeFileSync(appPath, '\uFEFF' + app, 'utf8');
console.log(`\n  App.jsx saved. Changes: ${changes}`);

// ─────────────────────────────────────────────────────────────
// 2. SettingsModal.jsx  ─ ensure settings_transparency key exists in t()
//    and harden the transparency button label
// ─────────────────────────────────────────────────────────────
const smPath = path.join(__dirname, 'src', 'components', 'SettingsModal.jsx');
let sm = fs.readFileSync(smPath, 'utf8');
sm = sm.replace(/\r\n/g, '\n');

// Nothing structural to change — the button is already there. 
// Just ensure the section header is translated:
sm = sm.replace(
  `            Acceso Rápido`,
  `            {t('settings_quick_access') || 'Acceso Rápido'}`
);

fs.writeFileSync(smPath, sm, 'utf8');
console.log('  ✅ SettingsModal quick_access label hardened\n');

console.log('\n─── Done ───');
