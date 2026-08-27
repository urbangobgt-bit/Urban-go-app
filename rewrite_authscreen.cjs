#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');
if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
content = content.replace(/\r\n/g, '\n');

// Find the AuthScreen component start/end and replace it entirely
const START = `const AuthScreen = ({ type, onBack, onSuccess, dark }) => {`;
const END   = `};\n`;  // We'll find the right ending by locating the start index

const startIdx = content.indexOf(START);
if (startIdx === -1) { console.error('❌ AuthScreen start not found'); process.exit(1); }

// Walk forward from start to find the matching closing }; of the component
let depth = 0;
let i = startIdx;
let firstBrace = -1;
while (i < content.length) {
  if (content[i] === '{') { if (firstBrace === -1) firstBrace = i; depth++; }
  else if (content[i] === '}') {
    depth--;
    if (depth === 0 && firstBrace !== -1) {
      // Check if followed by ;\n
      i++; // skip }
      while (i < content.length && (content[i] === ';' || content[i] === '\n' || content[i] === '\r')) i++;
      break;
    }
  }
  i++;
}

const endIdx = i;
const oldComponent = content.slice(startIdx, endIdx);

const newComponent = `const AuthScreen = ({ type, onBack, onSuccess, dark }) => {
  const { t } = useI18n();
  const { signIn, signUp } = useAuth();

  const [name,            setName]            = useState('');
  const [email,           setEmail]           = useState('');
  const [pass,            setPass]            = useState('');
  const [confirmPass,     setConfirmPass]     = useState('');
  const [localidad,       setLocalidad]       = useState('');
  const [transporte,      setTransporte]      = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaLoading,  setCaptchaLoading]  = useState(false);
  const [err,             setErr]             = useState('');
  const [success,         setSuccess]         = useState('');
  const [loading,         setLoading]         = useState(false);

  const LOCALIDADES = [
    'Kennedy', 'Bosa', 'Suba', 'Chapinero', 'Teusaquillo',
    'Barrios Unidos', 'Puente Aranda', 'Mártires', 'Santa Fe',
    'Los Mártires', 'Engativá', 'Fontibón', 'Usaquén', 'Usme', 'Ciudad Bolívar'
  ];

  const TRANSPORTES = [
    'TransMilenio / SITP', 'Bicicleta', 'Carro particular',
    'Moto', 'Peatón', 'Taxi / Plataforma', 'Otro'
  ];

  const handleCaptcha = () => {
    if (captchaVerified || captchaLoading) return;
    setCaptchaLoading(true);
    setTimeout(() => { setCaptchaVerified(true); setCaptchaLoading(false); }, 1200);
  };

  const canSubmit = () => {
    if (!email.includes('@') || pass.trim().length < 6) return false;
    if (type === 'register') {
      return (
        name.trim() !== '' &&
        pass === confirmPass &&
        localidad !== '' &&
        transporte !== '' &&
        captchaVerified
      );
    }
    return true;
  };

  const submit = async () => {
    setErr(''); setSuccess('');
    if (!email.includes('@'))      { setErr(t('auth_err_email'));             return; }
    if (pass.trim().length < 6)    { setErr(t('auth_err_password_short'));    return; }
    if (type === 'register') {
      if (!name.trim())            { setErr(t('auth_err_name'));              return; }
      if (pass !== confirmPass)    { setErr(t('auth_err_password_mismatch')); return; }
      if (!localidad)              { setErr(t('reg_localidad_label') + ' ' + t('auth_is_required')); return; }
      if (!transporte)             { setErr(t('reg_transporte_label') + ' ' + t('auth_is_required')); return; }
      if (!captchaVerified)        { setErr(t('reg_captcha_pending'));         return; }
    }

    const uname = type === 'register' ? name : (email.split('@')[0] || 'Ciudadano');
    setLoading(true);

    try {
      if (type === 'register') {
        const { error } = await signUp(email, pass, { name: uname, localidad, transporte, avatar: '👤' });
        if (error) throw error;
        setSuccess(t('auth_success_registered'));
      } else {
        const { error } = await signIn(email, pass);
        if (error) { setErr(t('auth_err_invalid_credentials')); setLoading(false); return; }
      }
    } catch (e) {
      setLoading(false);
      setErr(e.message || t('auth_err_invalid_credentials'));
      return;
    }

    const u = { name: uname, email, avatar: '👤', localidad: localidad || '—', transporte: transporte || '—' };
    localStorage.setItem('urbanGoUser', JSON.stringify(u));
    localStorage.setItem('urbango_mock_session', JSON.stringify({
      session: { user: { id: 'mock-' + Date.now(), email }, access_token: 'mock' },
      profile: u
    }));
    setLoading(false);
    setTimeout(() => onSuccess(u), type === 'register' ? 800 : 0);
  };

  const inpClass = \`w-full border p-3.5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#B30000] transition-all font-semibold text-sm shadow-inner \${
    dark ? 'bg-zinc-800 text-white border-zinc-700 placeholder-zinc-500' : 'bg-zinc-100 text-zinc-900 border-zinc-300 placeholder-zinc-500'
  }\`;
  const selClass = \`w-full border p-3.5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#B30000] transition-all font-semibold text-sm appearance-none \${
    dark ? 'bg-zinc-800 text-white border-zinc-700' : 'bg-zinc-100 text-zinc-900 border-zinc-300'
  }\`;
  const labelClass = \`block text-[10px] font-black uppercase tracking-widest mb-1.5 \${dark ? 'text-zinc-400' : 'text-zinc-500'}\`;

  return (
    <div className={\`w-full h-full overflow-y-auto no-scroll flex flex-col animate-fade-in-smooth \${dark ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'}\`}>
      <div className="p-7 flex flex-col flex-1 max-w-md mx-auto w-full">

        {/* Back button */}
        <button onClick={onBack} className={\`mb-4 self-start transition-colors \${dark ? 'text-zinc-500 hover:text-[#E53935]' : 'text-zinc-400 hover:text-[#B30000]'}\`}>
          <X size={26} />
        </button>

        {/* Header */}
        <h2 className="text-3xl font-black text-[#B30000] mb-1">
          {type === 'login' ? t('auth_login_welcome') : t('auth_register_welcome')}
        </h2>
        <p className={\`font-semibold mb-5 text-xs uppercase tracking-widest \${dark ? 'text-zinc-400' : 'text-zinc-500'}\`}>
          {type === 'login' ? t('auth_login_subtitle') : t('auth_register_subtitle')}
        </p>

        {/* Error/Success banners */}
        {err && (
          <div className={\`p-3 rounded-xl mb-3 text-xs font-bold border \${dark ? 'bg-red-950/40 text-red-300 border-red-800/50' : 'bg-red-50 text-red-600 border-red-200'}\`}>
            ⚠️ {err}
          </div>
        )}
        {success && (
          <div className={\`p-3 rounded-xl mb-3 text-xs font-bold border \${dark ? 'bg-green-950/40 text-green-300 border-green-800/50' : 'bg-green-50 text-green-700 border-green-200'}\`}>
            ✅ {success}
          </div>
        )}

        {/* Form fields */}
        <div className="space-y-3 flex-1">

          {/* Full name — register only */}
          {type === 'register' && (
            <div>
              <label className={labelClass}>{t('auth_fullname_label')} *</label>
              <input value={name} onChange={e => setName(e.target.value)} className={inpClass} placeholder={t('auth_fullname_placeholder')} />
            </div>
          )}

          {/* Email */}
          <div>
            <label className={labelClass}>{t('auth_email_label')} *</label>
            <input value={email} onChange={e => setEmail(e.target.value)} className={inpClass} placeholder={t('auth_email_placeholder')} type="email" autoComplete="email" />
          </div>

          {/* Password */}
          <div>
            <label className={labelClass}>{t('auth_password_label')} *</label>
            <input value={pass} onChange={e => setPass(e.target.value)} className={inpClass} placeholder={t('auth_password_placeholder')} type="password" autoComplete={type === 'login' ? 'current-password' : 'new-password'} />
          </div>

          {/* Confirm password — register only */}
          {type === 'register' && (
            <div>
              <label className={labelClass}>{t('auth_confirm_password_label')} *</label>
              <input
                value={confirmPass}
                onChange={e => setConfirmPass(e.target.value)}
                className={\`\${inpClass} \${confirmPass && pass !== confirmPass ? 'border-[#B30000] ring-1 ring-[#B30000]' : ''}\`}
                placeholder={t('auth_confirm_password_placeholder')}
                type="password"
                autoComplete="new-password"
              />
              {confirmPass && pass !== confirmPass && (
                <p className="text-[9px] text-[#B30000] font-bold mt-1">{t('auth_err_password_mismatch')}</p>
              )}
            </div>
          )}

          {/* Localidad — register only */}
          {type === 'register' && (
            <div>
              <label className={labelClass}>{t('reg_localidad_label')} *</label>
              <select value={localidad} onChange={e => setLocalidad(e.target.value)} className={selClass}>
                <option value="">{t('reg_localidad_label')}…</option>
                {LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          )}

          {/* Transporte — register only */}
          {type === 'register' && (
            <div>
              <label className={labelClass}>{t('reg_transporte_label')} *</label>
              <select value={transporte} onChange={e => setTransporte(e.target.value)} className={selClass}>
                <option value="">{t('reg_transporte_label')}…</option>
                {TRANSPORTES.map(tr => <option key={tr} value={tr}>{tr}</option>)}
              </select>
            </div>
          )}

          {/* Visual CAPTCHA — register only */}
          {type === 'register' && (
            <div className={\`p-4 rounded-2xl border flex items-center gap-4 transition-all \${
              captchaVerified
                ? dark ? 'bg-green-950/30 border-green-700/50' : 'bg-green-50 border-green-300'
                : dark ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-300'
            }\`}>
              <button
                type="button"
                onClick={handleCaptcha}
                aria-label={t('reg_captcha_label')}
                className={\`w-8 h-8 flex-shrink-0 rounded-md border-2 transition-all flex items-center justify-center \${
                  captchaVerified ? 'bg-[#2D8B3C] border-[#2D8B3C]'
                  : captchaLoading ? 'border-[#B30000] bg-zinc-50'
                  : dark ? 'border-zinc-600 bg-zinc-700 hover:border-[#B30000]' : 'border-zinc-400 bg-white hover:border-[#B30000]'
                }\`}
              >
                {captchaVerified && <span className="text-white font-black text-base">✓</span>}
                {captchaLoading && !captchaVerified && <span className="text-[#B30000] text-sm animate-spin inline-block">↻</span>}
              </button>
              <div className="flex-1 min-w-0">
                <p className={\`font-black text-sm \${dark ? 'text-white' : 'text-zinc-900'}\`}>{t('reg_captcha_label')}</p>
                <p className={\`text-[10px] font-bold transition-colors \${
                  captchaVerified ? 'text-[#2D8B3C]' : captchaLoading ? 'text-[#B30000]' : dark ? 'text-zinc-500' : 'text-zinc-400'
                }\`}>
                  {captchaVerified ? t('reg_captcha_verified') : captchaLoading ? t('reg_captcha_verifying') : t('reg_captcha_pending')}
                </p>
              </div>
              <div className={\`text-right text-[8px] font-bold leading-tight \${dark ? 'text-zinc-600' : 'text-zinc-400'}\`}>
                reCAPTCHA<br/>Privacidad
              </div>
            </div>
          )}

          {/* Forgot password — login only */}
          {type === 'login' && (
            <div className="text-right">
              <button type="button" className="text-[10px] font-bold text-[#B30000] hover:underline">
                {t('auth_forgot_password')}
              </button>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={submit}
            disabled={!canSubmit() || loading}
            className="w-full bg-gradient-to-r from-[#B30000] to-[#8E0000] text-white py-4 rounded-2xl font-black text-sm shadow-2xl active:scale-95 transition-all mt-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading && <span className="animate-spin text-lg">↻</span>}
            {type === 'login' ? t('auth_submit_login') : t('auth_submit_register')}
          </button>

        </div>
      </div>
    </div>
  );
};`;

if (!oldComponent) { console.error('❌ Could not locate AuthScreen body'); process.exit(1); }
content = content.slice(0, startIdx) + newComponent + '\n' + content.slice(endIdx);
fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
console.log('✅ AuthScreen rewritten successfully.');
