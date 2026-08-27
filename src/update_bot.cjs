const fs = require('fs');
let code = fs.readFileSync('src/App.jsx', 'utf8');

// Replace SYSTEM_PROMPT with a function
const newSystemPrompt = `// ── SYSTEM PROMPT PARA METROBOT IA ──────────────────────────────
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
};`;

code = code.replace(/\/\/ ── SYSTEM PROMPT PARA METROBOT IA ──────────────────────────────[\s\S]*?tono servicial\.\`;/, newSystemPrompt);

// Update callMetroAI signature
code = code.replace('const callMetroAI = async (prompt) => {', 'const callMetroAI = async (prompt, lang, t) => {\n  const systemPrompt = getSystemPrompt(lang, t);\n  // In a real integration, systemPrompt would be sent to the LLM backend.');

// Update ChatModal to pass lang and t
code = code.replace('const res = await callMetroAI(msg);', 'const res = await callMetroAI(msg, lang, t);');

// A fix for 'dash_avance' string interpolation in callMetroAI:
code = code.replace("📊 {t('dash_avance')} **${st.progress}**", "📊 ${t('dash_avance')} **${st.progress}**");

fs.writeFileSync('src/App.jsx', code);
console.log('MetroBot system prompt updated');
