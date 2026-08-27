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

// 1. Update AuthScreen component to consume useAuth context and support localization
replace(
  `const AuthScreen = ({ type, onBack, onSuccess, dark }) => {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [transporte, setTransporte] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaAnimating, setCaptchaAnimating] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);`,
  `const AuthScreen = ({ type, onBack, onSuccess, dark }) => {
  const { t } = useI18n();
  const { signIn, signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [transporte, setTransporte] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaAnimating, setCaptchaAnimating] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);`,
  'Inject useAuth hook into AuthScreen'
);

// 2. Refactor submit function to utilize Context action
replace(
  `  const submit = async () => {
    setErr('');
    if (!email.includes('@')) { setErr('Ingresa un correo válido con @'); return; }
    if (pass.trim() === '') { setErr('La contraseña no puede estar vacía'); return; }
    if (type === 'register') {
      if (name.trim() === '') { setErr('El nombre no puede estar vacío'); return; }
      if (!localidad) { setErr(t('reg_localidad_label') + ' es obligatorio'); return; }
      if (!transporte) { setErr(t('reg_transporte_label') + ' es obligatorio'); return; }
      if (!captchaVerified) { setErr(t('reg_captcha_pending')); return; }
    }
    const uname = type === 'register' ? name : (email.split('@')[0] || 'Ciudadano');
    setLoading(true);
    try {
      if (!isMocking) {
        if (type === 'register') {
          const { error } = await supabase.auth.signUp({ email, password: pass, options: { data: { name: uname } } });
          if (error) throw error;
          // Save demographics to user_profiles
          await supabase.from('user_profiles').upsert({ email, localidad, transporte });
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
          if (error) throw error;
        }
      }
    } catch (e) { setLoading(false); setErr(e.message); return; }

    const u = { name: uname, email, avatar: '👤', localidad: localidad || '—', transporte: transporte || '—' };
    localStorage.setItem('urbanGoUser', JSON.stringify(u));
    // Also store mock session
    localStorage.setItem('urbango_mock_session', JSON.stringify({
      session: { user: { id: 'mock-' + Date.now(), email }, access_token: 'mock' },
      profile: u
    }));
    setLoading(false);
    onSuccess(u);
  };`,
  `  const submit = async () => {
    setErr('');
    if (!email.includes('@')) { setErr(t('auth_err_email')); return; }
    if (pass.trim() === '') { setErr(t('auth_err_password')); return; }
    if (type === 'register') {
      if (name.trim() === '') { setErr(t('auth_err_name')); return; }
      if (!localidad) { setErr(t('reg_localidad_label') + ' ' + t('auth_is_required')); return; }
      if (!transporte) { setErr(t('reg_transporte_label') + ' ' + t('auth_is_required')); return; }
      if (!captchaVerified) { setErr(t('reg_captcha_pending')); return; }
    }
    const uname = type === 'register' ? name : (email.split('@')[0] || 'Ciudadano');
    setLoading(true);
    try {
      if (type === 'register') {
        const { error } = await signUp(email, pass, {
          name: uname,
          localidad,
          transporte,
          avatar: '👤'
        });
        if (error) throw error;
      } else {
        const { error } = await signIn(email, pass);
        if (error) throw error;
      }
    } catch (e) {
      setLoading(false);
      setErr(e.message);
      return;
    }

    const u = { name: uname, email, avatar: '👤', localidad: localidad || '—', transporte: transporte || '—' };
    localStorage.setItem('urbanGoUser', JSON.stringify(u));
    setLoading(false);
    onSuccess(u);
  };`,
  'Refactor submit method to call Context signUp and signIn'
);

// 3. Localize JSX elements in AuthScreen
replace(
  `        <h2 className="text-3xl font-black text-[#B30000] mb-1">
          {type === 'login' ? 'Hola de nuevo 👋' : '¡Únete al Metro! 🚇'}
        </h2>
        <p className={\`font-semibold mb-6 text-xs uppercase tracking-widest \${dark ? 'text-zinc-400' : 'text-zinc-500'}\`}>
          {type === 'login' ? 'Ingresa tus datos' : 'Crea tu cuenta gratuita'}
        </p>`,
  `        <h2 className="text-3xl font-black text-[#B30000] mb-1">
          {type === 'login' ? t('auth_login_welcome') : t('auth_register_welcome')}
        </h2>
        <p className={\`font-semibold mb-6 text-xs uppercase tracking-widest \${dark ? 'text-zinc-400' : 'text-zinc-500'}\`}>
          {type === 'login' ? t('auth_login_subtitle') : t('auth_register_subtitle')}
        </p>`,
  'Localize AuthScreen welcome headers'
);

replace(
  `          {type === 'register' && (
            <input value={name} onChange={e => setName(e.target.value)} className={inpClass} placeholder="Nombre completo *" />
          )}
          <input value={email} onChange={e => setEmail(e.target.value)} className={inpClass} placeholder="Correo electrónico *" type="email" />
          <input value={pass} onChange={e => setPass(e.target.value)} className={inpClass} placeholder="Contraseña *" type="password" />`,
  `          {type === 'register' && (
            <input value={name} onChange={e => setName(e.target.value)} className={inpClass} placeholder={t('auth_fullname_placeholder')} />
          )}
          <input value={email} onChange={e => setEmail(e.target.value)} className={inpClass} placeholder={t('auth_email_placeholder')} type="email" />
          <input value={pass} onChange={e => setPass(e.target.value)} className={inpClass} placeholder={t('auth_password_placeholder')} type="password" />`,
  'Localize AuthScreen input placeholders'
);

replace(
  `          <button
            onClick={submit}
            disabled={!canSubmit() || loading}
            className="w-full bg-[#B30000] text-white py-4 rounded-2xl font-black text-base shadow-2xl active:scale-95 transition-transform mt-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <span className="animate-spin text-xl">↻</span> : null}
            {type === 'login' ? 'Entrar' : 'Registrarme'}
          </button>`,
  `          <button
            onClick={submit}
            disabled={!canSubmit() || loading}
            className="w-full bg-[#B30000] text-white py-4 rounded-2xl font-black text-base shadow-2xl active:scale-95 transition-transform mt-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <span className="animate-spin text-xl">↻</span> : null}
            {type === 'login' ? t('auth_submit_login') : t('auth_submit_register')}
          </button>`,
  'Localize AuthScreen action buttons'
);

fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
console.log(`\n✨ Done! Total changes: ${changesMade}`);
