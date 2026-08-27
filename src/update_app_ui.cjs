const fs = require('fs');
let code = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Inject LanguageSwitcher in Header (between Micro-Indicator and Search Button)
const headerSearchBtn = '<button onClick={() => setIsSearchOpen(true)}';
const headerSwitcher = `<LanguageSwitcher variant="capsule" direction="down" />\n                  <button onClick={() => setIsSearchOpen(true)}`;
code = code.replace(headerSearchBtn, headerSwitcher);

// 2. Inject LanguageSwitcher in Sidebar (above institutional seal)
const sidebarSeal = `{/* ── SELLO INSTITUCIONAL (sidebar footer) ── */}`;
const sidebarSwitcher = `<div className={\`px-3 py-2 border-t \${dark ? 'border-zinc-800' : 'border-zinc-100'}\`}>\n                  <LanguageSwitcher variant="sidebar" direction="up" />\n                </div>\n                {/* ── SELLO INSTITUCIONAL (sidebar footer) ── */}`;
code = code.replace(sidebarSeal, sidebarSwitcher);

// 3. Inject LanguageSwitcher in AuthScreen
// First add useI18n
code = code.replace(/const AuthScreen = \(\{ type, onBack, onSuccess, dark \}\) => \{/g, 'const AuthScreen = ({ type, onBack, onSuccess, dark }) => {\n  const { t, lang } = useI18n();');

// Inject absolute top-right switcher
const authCloseBtn = `<button onClick={onBack} className={\`w-12 h-12 rounded-full`;
const authSwitcher = `<div className="absolute top-6 right-6 md:top-8 md:right-8 z-[210]">\n            <LanguageSwitcher variant="auth" direction="down" />\n          </div>\n          <button onClick={onBack} className={\`w-12 h-12 rounded-full`;
code = code.replace(authCloseBtn, authSwitcher);

// 4. PerfilTab - Preferencias del Sistema (Idioma)
// In PerfilTab, there is an Apariencia section. Let's find it.
const aparienciaSection = `<div className={\`rounded-3xl p-6 border \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>\n          <h3 className={\`font-black text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t('apariencia')}</h3>`;

const idiomaSection = `<div className={\`rounded-3xl p-6 border \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
          <h3 className={\`font-black text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>Idioma de la Plataforma</h3>
          <div className="flex flex-col gap-3">
            {[
              { code: 'ES', flag: '🇪🇸', label: 'Español (ES)' },
              { code: 'EN', flag: '🇺🇸', label: 'English (EN)' },
              { code: 'PT', flag: '🇧🇷', label: 'Português (PT)' },
              { code: 'ZH', flag: '🇨🇳', label: '中文 (ZH)' }
            ].map(l => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={\`flex items-center justify-between px-4 py-3 rounded-2xl border transition-all \${
                  lang === l.code
                    ? 'border-[#B30000] bg-red-50 dark:bg-[#B30000]/10'
                    : dark ? 'border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:text-zinc-200' : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900'
                }\`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{l.flag}</span>
                  <span className="font-bold">{l.label}</span>
                </div>
                <div className={\`w-5 h-5 rounded-full border-2 flex items-center justify-center \${lang === l.code ? 'border-[#B30000]' : dark ? 'border-zinc-600' : 'border-zinc-300'}\`}>
                  {lang === l.code && <div className="w-2.5 h-2.5 rounded-full bg-[#B30000]" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className={\`rounded-3xl p-6 border \${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>\n          <h3 className={\`font-black text-lg mb-4 \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t('apariencia')}</h3>`;

code = code.replace(aparienciaSection, idiomaSection);

// To make setLang work inside PerfilTab, we need to extract it from useI18n in PerfilTab.
// PerfilTab already has: `const { t, lang } = useI18n();` (from previous injection).
code = code.replace(/const \{ t, lang \} = useI18n\(\);/g, 'const { t, lang, setLang } = useI18n();');

fs.writeFileSync('src/App.jsx', code);
console.log('UI updates applied');
