import { useState } from 'react';
import { X, ShieldCheck, Bell, BellOff, Globe } from 'lucide-react';
import { useI18n } from '../i18nContext';
import LanguageSwitcher from '../LanguageSwitcher';

export default function SettingsModal({ isOpen, onClose, dark, user, onNavigate }) {
  const { t } = useI18n();
  const [trafficNotifs, setTrafficNotifs] = useState(true);

  if (!isOpen) return null;

  const localidad = user?.localidad || '—';
  const transporte = user?.transporte || '—';

  return (
    <>
      {/* Backdrop */}
      <div
        className="absolute inset-0 z-[180] bg-zinc-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div className={`absolute top-0 right-0 bottom-0 z-[190] w-80 max-w-[90vw] shadow-2xl flex flex-col animate-in slide-in-from-right-8 duration-300 transition-colors ${dark ? 'bg-zinc-900 border-l border-zinc-800' : 'bg-white border-l border-zinc-200'}`}>

        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-5 border-b ${dark ? 'border-zinc-800' : 'border-zinc-100'}`}>
          <h2 className={`font-black text-xl italic tracking-tight ${dark ? 'text-white' : 'text-zinc-900'}`}>
            ⚙️ {t('settings_title')}
          </h2>
          <button onClick={onClose} className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${dark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'}`}>
            <X size={18} />
          </button>
        </div>

        {/* Content scrollable */}
        <div className="flex-1 overflow-y-auto no-scroll p-5 space-y-5">

          {/* Perfil del usuario */}
          <section>
            <p className={`text-[9px] font-black uppercase tracking-widest mb-3 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {t('settings_profile')}
            </p>
            <div className={`rounded-2xl p-4 border ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full border-2 border-[#B30000] flex items-center justify-center text-xl ${dark ? 'bg-zinc-700' : 'bg-zinc-100'}`}>
                  {user?.avatar || '👤'}
                </div>
                <div>
                  <p className={`font-black text-sm ${dark ? 'text-white' : 'text-zinc-900'}`}>{user?.name || 'Ciudadano'}</p>
                  <p className={`text-[9px] font-bold uppercase tracking-widest ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>Metro de Bogotá · L1</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className={`p-3 rounded-xl ${dark ? 'bg-zinc-700/50' : 'bg-white border border-zinc-200'}`}>
                  <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>{t('settings_localidad')}</p>
                  <p className={`text-xs font-black truncate ${dark ? 'text-zinc-200' : 'text-zinc-800'}`}>{localidad}</p>
                </div>
                <div className={`p-3 rounded-xl ${dark ? 'bg-zinc-700/50' : 'bg-white border border-zinc-200'}`}>
                  <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>{t('settings_transporte')}</p>
                  <p className={`text-xs font-black truncate ${dark ? 'text-zinc-200' : 'text-zinc-800'}`}>{transporte}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Transparencia */}
          <section>
            <p className={`text-[9px] font-black uppercase tracking-widest mb-3 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {t('settings_quick_access') || 'Acceso Rápido'}
            </p>
            <button
              onClick={() => { onNavigate('transparencia'); onClose(); }}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl border font-bold text-sm transition-all active:scale-95 ${dark ? 'bg-zinc-800 border-zinc-700 text-zinc-200 hover:border-[#2D8B3C]/60' : 'bg-zinc-50 border-zinc-200 text-zinc-900 hover:border-[#2D8B3C]/40 hover:bg-green-50'}`}
            >
              <ShieldCheck size={18} className="text-[#2D8B3C] flex-shrink-0" />
              <span>{t('settings_transparency')}</span>
            </button>
          </section>

          {/* Notificaciones de tráfico */}
          <section>
            <p className={`text-[9px] font-black uppercase tracking-widest mb-3 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {t('settings_notifications')}
            </p>
            <div className={`rounded-2xl p-4 border ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {trafficNotifs
                    ? <Bell size={18} className="text-[#B30000]" />
                    : <BellOff size={18} className={dark ? 'text-zinc-500' : 'text-zinc-400'} />
                  }
                  <div>
                    <p className={`font-black text-sm ${dark ? 'text-white' : 'text-zinc-900'}`}>{t('settings_notif_toggle')}</p>
                    <p className={`text-[9px] font-bold ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>{trafficNotifs ? 'Activadas' : 'Desactivadas'}</p>
                  </div>
                </div>
                <button
                  onClick={() => setTrafficNotifs(v => !v)}
                  className={`w-12 h-6 rounded-full relative transition-all shadow-inner border ${trafficNotifs ? 'bg-[#B30000] border-[#B30000]' : dark ? 'bg-zinc-700 border-zinc-600' : 'bg-zinc-200 border-zinc-300'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${trafficNotifs ? 'left-6' : 'left-0.5'}`} />
                </button>
              </div>
            </div>
          </section>

          {/* Selector de idioma */}
          <section>
            <p className={`text-[9px] font-black uppercase tracking-widest mb-3 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              <Globe size={11} className="inline mr-1" />
              {t('settings_language')}
            </p>
            <div className={`rounded-2xl p-3 border ${dark ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}>
              <LanguageSwitcher variant="sidebar" direction="up" />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className={`px-5 py-4 border-t ${dark ? 'border-zinc-800' : 'border-zinc-100'}`}>
          <p className={`text-[8px] font-black uppercase tracking-widest text-center ${dark ? 'text-zinc-600' : 'text-zinc-400'}`}>
            UrbanGo · Metro de Bogotá · © 2026
          </p>
        </div>
      </div>
    </>
  );
}
