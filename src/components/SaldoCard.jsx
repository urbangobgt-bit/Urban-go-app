import { useState, useEffect, useRef } from 'react';
import { CreditCard, Wifi, RefreshCw, CheckCircle, X, ArrowRight } from 'lucide-react';
import { useI18n } from '../i18nContext';

const NFC_CSS = `
  @keyframes nfcRipple {
    0% { transform: scale(0.8); opacity: 0.8; }
    100% { transform: scale(2.2); opacity: 0; }
  }
  @keyframes nfcCardFloat {
    0%, 100% { transform: translateY(0px) rotate(-5deg); }
    50% { transform: translateY(-12px) rotate(-5deg); }
  }
  @keyframes nfcSuccess {
    0% { transform: scale(0.5); opacity: 0; }
    60% { transform: scale(1.15); }
    100% { transform: scale(1); opacity: 1; }
  }
  .nfc-ripple { animation: nfcRipple 1.8s ease-out infinite; }
  .nfc-ripple-2 { animation: nfcRipple 1.8s ease-out 0.6s infinite; }
  .nfc-card-float { animation: nfcCardFloat 2.5s ease-in-out infinite; }
  .nfc-success-pop { animation: nfcSuccess 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
`;

const MOCK_SALDO = {
  balance: '$18.500 COP',
  lastTrip: '23 Ago 2026 · E12 Av. Jiménez',
  cardHolder: 'Tarjeta Metro Bogotá',
  cardSuffix: '****7392',
};

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1-').replace(/-$/, '');
}

export default function SaldoCard({ dark, onClose }) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('manual');
  const [cardNum, setCardNum] = useState('');
  const [saldoResult, setSaldoResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // NFC states
  const [nfcStatus, setNfcStatus] = useState('idle'); // idle | reading | success | unsupported
  const [nfcSupported, setNfcSupported] = useState(false);
  const nfcReaderRef = useRef(null);

  useEffect(() => {
    setNfcSupported('NDEFReader' in window);
  }, []);

  const handleManualConsult = () => {
    const digits = cardNum.replace(/\D/g, '');
    if (digits.length !== 16) return;
    setLoading(true);
    setSaldoResult(null);
    setTimeout(() => {
      setLoading(false);
      setSaldoResult({ ...MOCK_SALDO, cardSuffix: `****${digits.slice(-4)}` });
    }, 1800);
  };

  const handleNFCRead = async () => {
    if (nfcSupported) {
      try {
        setNfcStatus('reading');
        const ndef = new window.NDEFReader();
        nfcReaderRef.current = ndef;
        await ndef.scan();
        ndef.addEventListener('reading', () => {
          if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
          setNfcStatus('success');
          setSaldoResult(MOCK_SALDO);
        });
      } catch (err) {
        console.error('NFC error:', err);
        setNfcStatus('unsupported');
      }
    } else {
      handleNFCSimulation();
    }
  };

  const handleNFCSimulation = () => {
    setNfcStatus('reading');
    setSaldoResult(null);
    setTimeout(() => {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setNfcStatus('success');
      setSaldoResult(MOCK_SALDO);
    }, 2500);
  };

  const resetNFC = () => {
    setNfcStatus('idle');
    setSaldoResult(null);
    if (nfcReaderRef.current) {
      try { nfcReaderRef.current.stop?.(); } catch (_) {}
    }
  };

  const card = (children, extraClass = '') => (
    <div className={`rounded-[2rem] p-6 border shadow-sm transition-colors ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} ${extraClass}`}>
      {children}
    </div>
  );

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <style>{NFC_CSS}</style>

      {/* Header */}
      <div className="px-2 mt-2 flex items-center justify-between">
        <div>
          <h2 className={`text-3xl font-black italic tracking-tighter leading-tight ${dark ? 'text-white' : 'text-zinc-900'}`}>
            {t("card_balance", "Saldo de Tarjeta")}<br />
            <span className="text-[#B30000]">{t("card_balance_sub", "Metro Bogotá")}</span>
          </h2>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#B30000] to-[#8E0000] flex items-center justify-center shadow-lg">
          <CreditCard size={28} className="text-white" />
        </div>
      </div>

      {/* Tab Switcher */}
      <div className={`flex p-1 rounded-2xl ${dark ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
        {[
          { key: 'manual', label: t('saldo_tab_manual'), icon: <CreditCard size={14} /> },
          { key: 'nfc', label: t('saldo_tab_nfc'), icon: <Wifi size={14} /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); resetNFC(); setSaldoResult(null); setCardNum(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 ${
              activeTab === tab.key
                ? 'bg-[#B30000] text-white shadow-md'
                : dark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── PESTAÑA 1: MANUAL ── */}
      {activeTab === 'manual' && (
        <>
          {card(
            <>
              <label className={`block text-[9px] font-black uppercase tracking-widest mb-3 ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {t('saldo_card_number')}
              </label>
              <div className="relative mb-4">
                <CreditCard size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`} />
                <input
                  value={cardNum}
                  onChange={e => setCardNum(formatCardNumber(e.target.value))}
                  placeholder="0000-0000-0000-0000"
                  maxLength={19}
                  className={`w-full pl-11 pr-4 py-4 rounded-2xl border text-sm font-black tracking-[0.2em] focus:outline-none focus:border-[#B30000] focus:ring-2 focus:ring-[#B30000]/20 transition-all ${
                    dark ? 'bg-zinc-800 border-zinc-700 text-white placeholder-zinc-600' : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                  }`}
                />
              </div>
              <button
                onClick={handleManualConsult}
                disabled={loading || cardNum.replace(/\D/g, '').length !== 16}
                className="w-full bg-gradient-to-r from-[#B30000] to-[#8E0000] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {loading
                  ? <><RefreshCw size={16} className="animate-spin" /> Consultando...</>
                  : <>{t('saldo_consult_btn')} <ArrowRight size={16} /></>
                }
              </button>
            </>
          )}

          {/* Resultado manual */}
          {saldoResult && <SaldoResultCard result={saldoResult} dark={dark} t={t} />}
        </>
      )}

      {/* ── PESTAÑA 2: NFC ── */}
      {activeTab === 'nfc' && (
        <>
          {nfcStatus === 'idle' && (
            card(
              <div className="flex flex-col items-center py-4">
                {/* Animación del teléfono + tarjeta */}
                <div className="relative w-48 h-48 flex items-center justify-center mb-6">
                  {/* Ondas de pulso */}
                  <div className="absolute w-32 h-32 rounded-full border-2 border-[#B30000]/30 nfc-ripple" />
                  <div className="absolute w-32 h-32 rounded-full border-2 border-[#B30000]/20 nfc-ripple-2" />

                  {/* Teléfono */}
                  <div className={`relative w-20 h-32 rounded-[1.2rem] border-4 flex items-center justify-center shadow-xl ${dark ? 'bg-zinc-800 border-zinc-600' : 'bg-zinc-100 border-zinc-300'}`}>
                    <div className={`w-1 h-4 rounded-full ${dark ? 'bg-zinc-600' : 'bg-zinc-300'} absolute -top-2`} />
                    <Wifi size={28} className="text-[#B30000]" />
                    <div className={`absolute bottom-1.5 w-8 h-1 rounded-full ${dark ? 'bg-zinc-600' : 'bg-zinc-300'}`} />
                  </div>

                  {/* Tarjeta flotante */}
                  <div className="absolute -bottom-1 -right-2 nfc-card-float">
                    <div className="w-14 h-9 bg-gradient-to-br from-[#B30000] to-[#2D8B3C] rounded-lg shadow-lg border-2 border-white/30 flex items-center justify-center">
                      <div className="w-8 h-5 rounded border border-[#FFD600]/60 bg-[#FFD600]/20" />
                    </div>
                  </div>
                </div>

                <p className={`text-center text-sm font-bold mb-6 leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {t('saldo_nfc_instruction')}
                </p>

                {!nfcSupported && (
                  <p className={`text-center text-[10px] font-black uppercase tracking-widest mb-4 px-4 py-2 rounded-xl border ${dark ? 'bg-amber-950/30 border-amber-800/40 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
                    {t('saldo_nfc_unsupported')}
                  </p>
                )}

                <button
                  onClick={handleNFCRead}
                  className="w-full bg-gradient-to-r from-[#B30000] to-[#8E0000] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Wifi size={18} />
                  {nfcSupported ? 'Activar NFC' : t('saldo_nfc_simulation')}
                </button>
              </div>
            )
          )}

          {nfcStatus === 'reading' && (
            card(
              <div className="flex flex-col items-center py-8">
                <div className="relative w-28 h-28 flex items-center justify-center mb-5">
                  <div className="absolute w-full h-full rounded-full border-4 border-[#B30000]/40 nfc-ripple" />
                  <div className="absolute w-full h-full rounded-full border-4 border-[#B30000]/25 nfc-ripple-2" />
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${dark ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                    <Wifi size={30} className="text-[#B30000] animate-pulse" />
                  </div>
                </div>
                <p className={`font-black text-lg ${dark ? 'text-white' : 'text-zinc-900'}`}>{t('saldo_nfc_reading')}</p>
                <p className={`text-xs mt-2 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>{t('saldo_nfc_instruction')}</p>
                <div className="flex gap-1.5 mt-5">
                  {[0, 150, 300].map(d => (
                    <div key={d} className="w-2.5 h-2.5 bg-[#B30000] rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            )
          )}

          {nfcStatus === 'success' && saldoResult && (
            <>
              {card(
                <div className="flex flex-col items-center py-4 nfc-success-pop">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#2D8B3C] to-[#1a5c26] rounded-full flex items-center justify-center shadow-lg mb-3">
                    <CheckCircle size={32} className="text-white" />
                  </div>
                  <p className={`font-black text-lg ${dark ? 'text-white' : 'text-zinc-900'}`}>{t('saldo_nfc_success')}</p>
                </div>
              )}
              <SaldoResultCard result={saldoResult} dark={dark} t={t} />
              <button onClick={resetNFC} className={`w-full py-3 rounded-2xl border font-black text-sm uppercase tracking-widest transition-all active:scale-95 ${dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-900'}`}>
                <X size={14} className="inline mr-2" />Nueva Lectura
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

function SaldoResultCard({ result, dark, t }) {
  return (
    <div className={`rounded-[2rem] overflow-hidden border shadow-lg transition-colors nfc-success-pop ${dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}>
      {/* Tarjeta visual */}
      <div className="bg-gradient-to-br from-[#B30000] via-[#a00000] to-[#6B21A8] p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/5 -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 translate-y-6 -translate-x-6" />
        <p className="text-white/70 text-[10px] font-black uppercase tracking-widest">{result.cardHolder}</p>
        <p className="text-white font-black text-xl tracking-widest mt-1">{result.cardSuffix}</p>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-white/60 text-[9px] font-black uppercase tracking-widest">{t('saldo_result_label')}</p>
            <p className="text-white font-black text-4xl tracking-tighter mt-0.5">{result.balance}</p>
          </div>
          <CreditCard size={36} className="text-white/30" />
        </div>
      </div>
      {/* Info adicional */}
      <div className="p-5 space-y-3">
        <div className={`flex items-center justify-between text-xs ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
          <span className="font-black uppercase tracking-widest">{t('saldo_last_trip')}</span>
          <span className="font-bold">{result.lastTrip}</span>
        </div>
        <a
          href="https://www.metrodebogota.gov.co/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-gradient-to-r from-[#2D8B3C] to-[#1a5c26] text-white font-black text-xs uppercase tracking-widest shadow-md active:scale-95 transition-all"
        >
          <RefreshCw size={14} />
          {t('saldo_recharge_btn')}
        </a>
      </div>
    </div>
  );
}
