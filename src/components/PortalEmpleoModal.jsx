import { X, ExternalLink, ShieldCheck, AlertCircle, Building2, Briefcase } from 'lucide-react';

export default function PortalEmpleoModal({ isOpen, onClose, dark }) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[400] bg-black/70 backdrop-blur-xs animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="fixed inset-0 z-[410] flex items-center justify-center p-4">
        <div
          id="portal-empleo-modal"
          className={`w-full max-w-md rounded-[2rem] p-6 sm:p-7 shadow-2xl border transition-all animate-in zoom-in-95 duration-200 ${
            dark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#B30000] text-white flex items-center justify-center text-2xl shadow-md flex-shrink-0">
                🏛️
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#B30000]">
                  Alcaldía Mayor de Bogotá
                </span>
                <h3 className="font-black text-lg sm:text-xl tracking-tight leading-tight">
                  Portal de Empleo Distrital
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Cerrar modal"
            >
              <X size={20} />
            </button>
          </div>

          {/* Integration Notice Badge (User requirement: "Portal de empleo distrital en integración") */}
          <div className={`p-4 rounded-2xl border mb-5 flex items-start gap-3 ${
            dark ? 'bg-amber-950/30 border-amber-500/50 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            <AlertCircle size={22} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-sm uppercase tracking-wide text-amber-600 dark:text-amber-400">
                Portal de empleo distrital en integración
              </p>
              <p className="text-xs mt-1 font-medium leading-relaxed opacity-90">
                El sistema de vacantes distritales para la Primera Línea del Metro se está canalizando a través de la Agencia Pública de Empleo del Distrito Capital (Bogotá Trabaja).
              </p>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-3 mb-6 text-xs">
            <div className={`p-3 rounded-xl flex items-center gap-3 ${dark ? 'bg-zinc-800/80' : 'bg-zinc-100'}`}>
              <Building2 size={18} className="text-[#B30000] flex-shrink-0" />
              <div>
                <p className="font-bold">Secretaría Distrital de Desarrollo Económico</p>
                <p className={`text-[10px] ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>Convocatorias públicas y transparentes</p>
              </div>
            </div>

            <div className={`p-3 rounded-xl flex items-center gap-3 ${dark ? 'bg-zinc-800/80' : 'bg-zinc-100'}`}>
              <Briefcase size={18} className="text-emerald-500 flex-shrink-0" />
              <div>
                <p className="font-bold">180 Vacantes Especializadas L1</p>
                <p className={`text-[10px] ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>Operación, mecatrónica y mantenimiento</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              id="goto-bogotatrabaja-btn"
              href="https://bogotatrabaja.gov.co/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#B30000] hover:bg-[#C8102E] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 text-center"
            >
              <span>Ir a Bogotá Trabaja</span>
              <ExternalLink size={15} />
            </a>
            <button
              type="button"
              onClick={onClose}
              className={`py-3.5 px-5 rounded-xl border font-bold text-xs uppercase tracking-wider transition-all active:scale-95 text-center ${
                dark ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-700 hover:text-zinc-900'
              }`}
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
