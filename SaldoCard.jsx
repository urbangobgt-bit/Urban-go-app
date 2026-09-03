import { useState, useEffect, useRef } from 'react';
import { 
  CreditCard, 
  Wifi, 
  RefreshCw, 
  CheckCircle, 
  X, 
  ArrowRight, 
  Zap, 
  QrCode, 
  History, 
  ShieldCheck, 
  PlusCircle, 
  Smartphone,
  Check
} from 'lucide-react';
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

const INITIAL_HISTORY = [
  { id: 'h1', type: 'trip', title: 'Viaje Metro L1 · E12 Av. Jiménez', date: '27 Ago 2026, 14:15', amount: '-$3.300', icon: '🚆', color: 'text-red-500' },
  { id: 'h2', type: 'recharge', title: 'Recarga PSE Nequi', date: '26 Ago 2026, 08:30', amount: '+$30.000', icon: '💳', color: 'text-green-500' },
  { id: 'h3', type: 'trip', title: 'TransMilenio · Portal Américas', date: '25 Ago 2026, 17:42', amount: '-$2.950', icon: '🚌', color: 'text-red-500' },
  { id: 'h4', type: 'trip', title: 'Transbordo SITP · Cl 72', date: '25 Ago 2026, 18:20', amount: '$0', icon: '🔄', color: 'text-zinc-500' },
];

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1-').replace(/-$/, '');
}

export default function SaldoCard({ dark, onClose }) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('recarga'); // 'recarga' | 'nfc' | 'qr' | 'historial'
  
  // Card state with local storage persistence
  const [cardNum, setCardNum] = useState(() => {
    return localStorage.getItem('urbango_tullave_card') || '1000-0124-9876-5432';
  });
  const [balance, setBalance] = useState(24500);
  const [cardHolder, setCardHolder] = useState(() => {
    return localStorage.getItem('urbango_tullave_holder') || 'Ciudadano Metro';
  });
  const [cardType, setCardType] = useState('Personalizada Tullave / Metro');
  const [isEditingHolder, setIsEditingHolder] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [showSimBanner, setShowSimBanner] = useState(() => {
    return localStorage.getItem('urbango_hide_sim_banner') !== 'true';
  });

  const handleDismissBanner = () => {
    setShowSimBanner(false);
    localStorage.setItem('urbango_hide_sim_banner', 'true');
  };
  
  // Recharge flow
  const [rechargeAmount, setRechargeAmount] = useState(20000);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('nequi'); // 'nequi' | 'daviplata' | 'pse' | 'card'
  const [isRecharging, setIsRecharging] = useState(false);
  const [rechargeSuccess, setRechargeSuccess] = useState(null);
  
  // History state
  const [history, setHistory] = useState(INITIAL_HISTORY);
  
  // Consultation State
  const [consultLoading, setConsultLoading] = useState(false);
  const [consultMessage, setConsultMessage] = useState(null);

  // NFC states
  const [nfcStatus, setNfcStatus] = useState('idle'); // idle | reading | success | unsupported
  const [nfcSupported, setNfcSupported] = useState(false);
  const nfcReaderRef = useRef(null);

  useEffect(() => {
    setNfcSupported('NDEFReader' in window);
  }, []);

  const handleCardNumChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNum(formatted);
    localStorage.setItem('urbango_tullave_card', formatted);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleHolderChange = (e) => {
    setCardHolder(e.target.value);
    localStorage.setItem('urbango_tullave_holder', e.target.value);
  };

  const cleanDigits = cardNum.replace(/\D/g, '');
  const isCardValid = cleanDigits.length === 16;

  const handleManualConsult = () => {
    const digits = cardNum.replace(/\D/g, '');
    if (digits.length < 8) return;
    setConsultLoading(true);
    setConsultMessage(null);
    setTimeout(() => {
      setConsultLoading(false);
      setConsultMessage({
        text: `Tarjeta verificada · Saldo disponible: $${balance.toLocaleString('es-CO')} COP`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }, 900);
  };

  const handleExecuteRecharge = () => {
    const amountToCharge = customAmount ? parseInt(customAmount.replace(/\D/g, ''), 10) : rechargeAmount;
    if (!amountToCharge || amountToCharge < 2000) return;

    setIsRecharging(true);
    setTimeout(() => {
      setIsRecharging(false);
      const newBal = balance + amountToCharge;
      setBalance(newBal);
      const receiptId = `TUL-${Math.floor(100000 + Math.random() * 900000)}`;
      const nowStr = `${new Date().getDate()} Ago 2026, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      
      const newReceipt = {
        id: receiptId,
        amount: amountToCharge,
        method: paymentMethod.toUpperCase(),
        date: nowStr,
        newBalance: newBal
      };
      
      setRechargeSuccess(newReceipt);
      setHistory(prev => [
        {
          id: receiptId,
          type: 'recharge',
          title: `Recarga ${paymentMethod.toUpperCase()}`,
          date: nowStr,
          amount: `+$${amountToCharge.toLocaleString('es-CO')}`,
          icon: '💳',
          color: 'text-green-500'
        },
        ...prev
      ]);
    }, 1400);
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
    setTimeout(() => {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setNfcStatus('success');
    }, 2000);
  };

  const resetNFC = () => {
    setNfcStatus('idle');
    if (nfcReaderRef.current) {
      try { nfcReaderRef.current.stop?.(); } catch (_) {}
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-xl mx-auto pb-20 md:pb-6">
      <style>{NFC_CSS}</style>

      {/* Header */}
      <div className="px-2 mt-2 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#2D8B3C] animate-pulse" />
            <span className={`text-[9px] font-black uppercase tracking-widest ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Red Metro · Tullave SITP
            </span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-black italic tracking-tighter leading-tight ${dark ? 'text-white' : 'text-zinc-900'}`}>
            Saldo y Recarga <span className="text-[#B30000]">Tullave / Metro</span>
          </h2>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            className={`w-9 h-9 flex items-center justify-center rounded-full transition-all ${dark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'}`}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* ── NOTIFICACIÓN FLOTANTE / BANNER INFORMATIVO (DISMISSIBLE) ── */}
      {showSimBanner && (
        <div className="relative overflow-hidden rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-600/15 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-950 dark:border-amber-500/30 p-3.5 sm:p-4 text-zinc-800 dark:text-amber-200 shadow-md backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0 text-base shadow-sm border border-amber-500/30">
              🚆
            </div>
            <div className="flex-1 min-w-0 pr-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500/25 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30 flex items-center gap-1">
                  <span>ℹ️</span> Modo Simulador
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium leading-relaxed text-zinc-700 dark:text-amber-100/90">
                Por el momento, esta opción es un prototipo interactivo para demostrar el funcionamiento final que tendrá el sistema de recargas a medida que avanza la Línea 1 del Metro de Bogotá. Las transacciones no realizarán cobros reales.
              </p>
            </div>
            <button
              onClick={handleDismissBanner}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-white hover:bg-amber-500/20 transition-colors shrink-0"
              title="Ocultar notificación"
              aria-label="Cerrar aviso de simulador"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ── TARJETA VISUAL DIGITAL INTERACTIVA ── */}
      <div className="relative rounded-[2rem] overflow-hidden shadow-2xl p-5 sm:p-6 text-white border border-white/10 transition-all">
        {/* Background gradient style */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#B30000] via-[#8B0000] to-zinc-950 z-0" />
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-12 translate-x-12 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-36 h-36 rounded-full bg-amber-500/10 translate-y-10 -translate-x-10 blur-xl pointer-events-none" />
        
        {/* Card Content */}
        <div className="relative z-10 space-y-3.5 sm:space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🚆</span>
                <span className="text-xs font-black tracking-widest uppercase text-white/90">Metro de Bogotá · L1</span>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-widest text-white/70 block mt-0.5">
                {cardType}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-sm">
              <Wifi size={13} className="text-amber-300" />
              <span className="text-[9px] font-black uppercase tracking-wider text-white">NFC / Contactless</span>
            </div>
          </div>

          {/* Opción para poner el Número de Tarjeta (Funcional) */}
          <div className="py-1 space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="tullave-card-input" className="text-[10px] font-black uppercase tracking-widest text-white/80 flex items-center gap-1.5">
                <CreditCard size={12} className="text-amber-300" />
                <span>Número de Tarjeta Tullave / Metro</span>
              </label>
              <div className="flex items-center gap-1">
                {savedFeedback ? (
                  <span className="text-[9px] font-bold text-green-300 bg-green-950/50 px-2 py-0.5 rounded-full border border-green-500/30 flex items-center gap-1">
                    <Check size={10} /> Guardada
                  </span>
                ) : isCardValid ? (
                  <span className="text-[9px] font-bold text-amber-200 bg-black/30 px-2 py-0.5 rounded-full border border-white/15">
                    16 dígitos · Válida
                  </span>
                ) : (
                  <span className="text-[9px] font-bold text-white/60 bg-black/20 px-2 py-0.5 rounded-full">
                    {cleanDigits.length}/16 dígitos
                  </span>
                )}
              </div>
            </div>

            {/* Input interactivo integrado en el diseño de la tarjeta */}
            <div className="relative">
              <input
                id="tullave-card-input"
                type="text"
                value={cardNum}
                onChange={handleCardNumChange}
                placeholder="1000-0124-9876-5432"
                maxLength={19}
                className="w-full bg-black/40 hover:bg-black/50 focus:bg-black/60 border border-white/25 focus:border-white/80 rounded-2xl px-4 py-3 sm:py-3.5 font-mono text-base sm:text-xl font-black tracking-widest text-white outline-none transition-all placeholder-white/30 shadow-inner"
              />
              {cardNum && (
                <button
                  type="button"
                  onClick={() => {
                    setCardNum('');
                    localStorage.removeItem('urbango_tullave_card');
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                  title="Borrar número"
                  aria-label="Borrar número de tarjeta"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <p className="text-[9px] font-medium text-white/70 leading-tight">
              Ingresa o edita el número de tu tarjeta física para recargas en línea y validaciones de viaje.
            </p>
          </div>

          {/* Footer de Tarjeta */}
          <div className="pt-2 border-t border-white/15 flex justify-between items-end gap-2">
            <div className="min-w-0">
              <p className="text-[8px] font-black uppercase tracking-widest text-white/60">Estado de Tarjeta</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[#2D8B3C] animate-pulse flex-shrink-0" />
                <span className="text-[10px] sm:text-xs font-bold text-white/90 truncate">Activa · Red Metro</span>
              </div>
            </div>
            
            <div className="text-right min-w-0 flex-shrink-0">
              <p className="text-[8px] font-black uppercase tracking-widest text-white/60">Titular</p>
              {isEditingHolder ? (
                <div className="flex items-center gap-1 mt-0.5">
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={handleHolderChange}
                    onBlur={() => setIsEditingHolder(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingHolder(false)}
                    autoFocus
                    className="bg-black/50 border border-white/40 rounded px-2 py-0.5 text-xs font-black uppercase tracking-wider text-white outline-none w-28"
                  />
                  <button onClick={() => setIsEditingHolder(false)} className="p-0.5 text-white/80 hover:text-white">
                    <Check size={12} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingHolder(true)}
                  className="group flex items-center gap-1 text-right mt-0.5 hover:opacity-80 transition-opacity"
                  title="Clic para editar titular"
                >
                  <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-white truncate max-w-[130px] sm:max-w-[160px]">
                    {cardHolder}
                  </span>
                  <span className="text-[10px] text-white/50 group-hover:text-white">✏️</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── SELECTOR DE PESTAÑAS ── */}
      <div className={`flex p-1.5 rounded-2xl border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-100 border-zinc-200'}`}>
        {[
          { key: 'recarga', label: 'Recargar', icon: <Zap size={14} /> },
          { key: 'nfc', label: 'Lector NFC', icon: <Wifi size={14} /> },
          { key: 'qr', label: 'QR Digital', icon: <QrCode size={14} /> },
          { key: 'historial', label: 'Movimientos', icon: <History size={14} /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setRechargeSuccess(null); resetNFC(); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-[#B30000] text-white shadow-md'
                : dark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── PESTAÑA 1: RECARGAR TARJETA ── */}
      {activeTab === 'recarga' && (
        <div className={`rounded-3xl p-5 sm:p-6 border shadow-sm space-y-5 transition-colors ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          {rechargeSuccess ? (
            <div className="text-center py-4 space-y-4 popup-in">
              <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto text-green-500">
                <CheckCircle size={36} />
              </div>
              <div>
                <h3 className={`font-black text-xl italic ${dark ? 'text-white' : 'text-zinc-900'}`}>
                  ¡Recarga Exitosa!
                </h3>
                <p className={`text-xs mt-1 font-bold ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  Comprobante: #{rechargeSuccess.id} · {rechargeSuccess.date}
                </p>
              </div>
              <div className={`p-4 rounded-2xl border text-left space-y-2 ${dark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>
                <div className="flex justify-between text-xs font-bold">
                  <span className={dark ? 'text-zinc-400' : 'text-zinc-500'}>Monto Acreditado:</span>
                  <span className="text-[#2D8B3C] font-black">+${rechargeSuccess.amount.toLocaleString('es-CO')} COP</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className={dark ? 'text-zinc-400' : 'text-zinc-500'}>Método:</span>
                  <span className="font-black text-zinc-300">{rechargeSuccess.method}</span>
                </div>
                <div className="flex justify-between text-xs font-bold pt-2 border-t border-zinc-500/20">
                  <span className={dark ? 'text-zinc-300' : 'text-zinc-700'}>Nuevo Saldo Total:</span>
                  <span className="text-base font-black text-[#B30000]">${rechargeSuccess.newBalance.toLocaleString('es-CO')} COP</span>
                </div>
              </div>
              <button
                onClick={() => setRechargeSuccess(null)}
                className="w-full py-3.5 rounded-2xl bg-zinc-800 text-white font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
              >
                Hacer Otra Recarga
              </button>
            </div>
          ) : (
            <>
              {/* Tarjeta Destino Confirmada */}
              <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${dark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#B30000]/15 flex items-center justify-center text-[#B30000] shrink-0 font-bold text-xs">
                    💳
                  </div>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-black uppercase tracking-wider ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Tarjeta Destino de Recarga
                    </p>
                    <p className="font-mono text-xs font-black tracking-wider text-[#B30000] truncate">
                      {cardNum || '1000-0124-9876-5432'}
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-green-500 bg-green-950/20 px-2 py-0.5 rounded-full border border-green-500/20 shrink-0">
                  {isCardValid ? 'Válida' : 'Activa'}
                </span>
              </div>

              {/* Montos Rápidos */}
              <div>
                <label className={`block text-[10px] font-black uppercase tracking-widest mb-2.5 ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  1. Selecciona el Monto a Recargar
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[10000, 20000, 30000, 50000, 100000].map(val => (
                    <button
                      key={val}
                      onClick={() => { setRechargeAmount(val); setCustomAmount(''); }}
                      className={`py-3 rounded-2xl border text-xs font-black transition-all active:scale-95 flex flex-col items-center justify-center ${
                        rechargeAmount === val && !customAmount
                          ? 'bg-[#B30000] text-white border-[#B30000] shadow-md'
                          : dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-zinc-500' : 'bg-zinc-50 border-zinc-200 text-zinc-800 hover:border-zinc-300'
                      }`}
                    >
                      <span>${val.toLocaleString('es-CO')}</span>
                    </button>
                  ))}
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="Otro valor"
                      value={customAmount}
                      onChange={e => setCustomAmount(e.target.value)}
                      className={`w-full h-full text-center py-2 rounded-2xl border text-xs font-bold focus:outline-none focus:border-[#B30000] transition-all ${
                        customAmount
                          ? 'border-[#B30000] bg-[#B30000]/10 text-[#B30000] font-black'
                          : dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Medio de Pago */}
              <div>
                <label className={`block text-[10px] font-black uppercase tracking-widest mb-2.5 ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  2. Método de Pago Seguro
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'nequi', name: 'Nequi', icon: '🟣', sub: 'Sin costo' },
                    { id: 'daviplata', name: 'Daviplata', icon: '🔴', sub: 'Directo' },
                    { id: 'pse', name: 'PSE Bancos', icon: '🏦', sub: 'Débito' },
                    { id: 'card', name: 'Tarjetas', icon: '💳', sub: 'Visa / MC' },
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`p-3 rounded-2xl border text-left transition-all active:scale-95 flex flex-col justify-between ${
                        paymentMethod === m.id
                          ? 'border-[#B30000] bg-red-950/20 ring-2 ring-[#B30000]/30'
                          : dark ? 'bg-zinc-800/70 border-zinc-700 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-base">{m.icon}</span>
                        {paymentMethod === m.id && <Check size={12} className="text-[#B30000]" />}
                      </div>
                      <div>
                        <p className={`font-black text-xs ${dark ? 'text-white' : 'text-zinc-900'}`}>{m.name}</p>
                        <p className="text-[8px] text-zinc-500 uppercase font-bold">{m.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Botón de Pago */}
              <button
                onClick={handleExecuteRecharge}
                disabled={isRecharging}
                className="w-full bg-gradient-to-r from-[#B30000] to-[#8E0000] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isRecharging ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    <span>Procesando pago seguro...</span>
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    <span>Recargar ${(customAmount ? parseInt(customAmount, 10) || 0 : rechargeAmount).toLocaleString('es-CO')} COP</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                <ShieldCheck size={13} className="text-[#2D8B3C]" />
                <span>Transacción segura cifrada SSL · Metro de Bogotá S.A.</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── PESTAÑA 2: NFC ── */}
      {activeTab === 'nfc' && (
        <div className={`rounded-3xl p-6 border shadow-sm text-center space-y-6 transition-colors ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          {nfcStatus === 'idle' && (
            <div className="flex flex-col items-center py-2">
              <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                <div className="absolute w-28 h-28 rounded-full border-2 border-[#B30000]/40 nfc-ripple" />
                <div className="absolute w-28 h-28 rounded-full border-2 border-[#B30000]/20 nfc-ripple-2" />
                <div className={`relative w-16 h-28 rounded-2xl border-4 flex items-center justify-center shadow-xl ${dark ? 'bg-zinc-800 border-zinc-600' : 'bg-zinc-100 border-zinc-300'}`}>
                  <Wifi size={24} className="text-[#B30000]" />
                </div>
                <div className="absolute -bottom-1 -right-1 nfc-card-float">
                  <div className="w-12 h-8 bg-gradient-to-br from-[#B30000] to-[#2D8B3C] rounded-lg shadow-lg border border-white/40" />
                </div>
              </div>
              <h3 className={`font-black text-lg ${dark ? 'text-white' : 'text-zinc-900'}`}>Lector NFC Contactless</h3>
              <p className={`text-xs mt-1 max-w-xs font-bold leading-relaxed ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Acerca tu tarjeta física Tullave o Metro a la parte posterior de tu teléfono para sincronizar saldo al instante.
              </p>
              <button
                onClick={handleNFCRead}
                className="w-full mt-6 bg-[#B30000] text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Wifi size={16} />
                {nfcSupported ? 'Activar Sensor NFC' : 'Simular Lectura NFC'}
              </button>
            </div>
          )}

          {nfcStatus === 'reading' && (
            <div className="py-8 space-y-4">
              <div className="w-20 h-20 rounded-full bg-[#B30000]/20 flex items-center justify-center mx-auto border-2 border-[#B30000]">
                <Wifi size={32} className="text-[#B30000] animate-pulse" />
              </div>
              <p className={`font-black text-base ${dark ? 'text-white' : 'text-zinc-900'}`}>Leyendo chip de tarjeta...</p>
              <p className="text-xs text-zinc-500">Mantén la tarjeta cerca del sensor</p>
            </div>
          )}

          {nfcStatus === 'success' && (
            <div className="py-4 space-y-4 nfc-success-pop">
              <div className="w-14 h-14 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto text-green-500">
                <CheckCircle size={30} />
              </div>
              <h4 className={`font-black text-lg ${dark ? 'text-white' : 'text-zinc-900'}`}>¡Tarjeta Sincronizada!</h4>
              <p className={`text-xs font-bold ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Saldo actual: <strong className="text-[#B30000] text-sm">${balance.toLocaleString('es-CO')} COP</strong>
              </p>
              <button onClick={resetNFC} className="w-full py-3 rounded-2xl border font-black text-xs uppercase tracking-widest text-zinc-400 hover:text-white">
                Nueva Lectura
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── PESTAÑA 3: QR DIGITAL METRO ── */}
      {activeTab === 'qr' && (
        <div className={`rounded-3xl p-6 border shadow-sm text-center space-y-5 transition-colors ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Acceso Rápido a Torniquetes</span>
            <h3 className={`font-black text-lg italic mt-0.5 ${dark ? 'text-white' : 'text-zinc-900'}`}>Boleto QR Dinámico Metro L1</h3>
          </div>

          <div className="w-56 h-56 bg-white rounded-3xl p-4 mx-auto shadow-xl border-4 border-zinc-900 flex flex-col items-center justify-center relative">
            {/* Simulación visual de código QR */}
            <div className="grid grid-cols-6 gap-1.5 w-full h-full p-2">
              {Array.from({ length: 36 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`rounded-md ${
                    (i % 2 === 0 && i % 3 !== 0) || i < 8 || i > 28 || i === 15 || i === 20
                      ? 'bg-zinc-950'
                      : 'bg-zinc-200'
                  }`} 
                />
              ))}
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-xl bg-[#B30000] text-white flex items-center justify-center font-black text-xs shadow-md border-2 border-white">
                🚇
              </div>
            </div>
          </div>

          <p className={`text-xs font-bold leading-relaxed ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Presenta este código frente al lector óptico de los torniquetes en cualquiera de las 16 estaciones de la Línea 1.
          </p>

          <div className="flex justify-between items-center px-4 py-3 rounded-2xl bg-zinc-800/40 border border-zinc-700 text-xs font-bold">
            <span className="text-zinc-400">Tarifa por Viaje:</span>
            <span className="text-white font-black">$3.300 COP</span>
          </div>
        </div>
      )}

      {/* ── PESTAÑA 4: HISTORIAL DE MOVIMIENTOS ── */}
      {activeTab === 'historial' && (
        <div className={`rounded-3xl p-5 sm:p-6 border shadow-sm space-y-3 transition-colors ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="flex justify-between items-center mb-2">
            <span className={`text-[10px] font-black uppercase tracking-widest ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>Últimos Viajes y Recargas</span>
            <span className="text-[9px] font-black text-[#B30000] bg-red-950/30 px-2 py-0.5 rounded-md">Verificado</span>
          </div>

          <div className="space-y-2">
            {history.map(item => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                  dark ? 'bg-zinc-800/50 border-zinc-700/60' : 'bg-zinc-50 border-zinc-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center text-lg flex-shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className={`font-black text-xs truncate ${dark ? 'text-white' : 'text-zinc-900'}`}>{item.title}</p>
                    <p className="text-[9px] text-zinc-500 font-bold">{item.date}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <span className={`font-black text-xs ${item.color}`}>{item.amount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
