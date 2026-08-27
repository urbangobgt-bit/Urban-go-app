import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Globe } from 'lucide-react';
import { useI18n } from './i18nContext';

const LANGUAGES = [
  { code: 'ES', flag: '🇪🇸', label: 'ES', full: 'Español' },
  { code: 'EN', flag: '🇺🇸', label: 'EN', full: 'English' },
  { code: 'PT', flag: '🇧🇷', label: 'PT', full: 'Português' },
  { code: 'ZH', flag: '🇨🇳', label: 'ZH', full: '中文' }
];

export default function LanguageSwitcher({ variant = 'default', direction = 'down', isMobile = false }) {
  const { lang, setLang } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLang = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  let buttonClasses = '';
  let dropdownClasses = '';

  if (variant === 'capsule') {
    buttonClasses = 'bg-zinc-800/60 hover:bg-zinc-700/80 border border-white/10 text-xs text-white rounded-full px-3 py-1.5 flex items-center gap-2 transition-all shadow-md';
    dropdownClasses = 'bg-zinc-800/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl';
  } else if (variant === 'sidebar') {
    buttonClasses = 'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all text-zinc-400 hover:text-white hover:bg-zinc-800';
    dropdownClasses = 'w-full bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden';
  } else if (variant === 'auth') {
    buttonClasses = 'bg-white/10 hover:bg-white/20 border border-white/20 text-sm text-white rounded-xl px-4 py-2 flex items-center gap-2 transition-all shadow-lg backdrop-blur-md';
    dropdownClasses = 'bg-white/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl text-zinc-900';
  } else {
    buttonClasses = 'flex items-center gap-2 backdrop-blur-md bg-zinc-900/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white shadow-lg hover:bg-zinc-800/90 transition-all duration-300';
    dropdownClasses = 'min-w-[80px] bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl';
  }

  const dropdownPosition = direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2';
  const ChevronIcon = isOpen ? (direction === 'up' ? ChevronDown : ChevronUp) : (direction === 'up' ? ChevronUp : ChevronDown);

  return (
    <div className={`relative ${isMobile ? 'flex justify-center my-4' : ''} ${variant === 'sidebar' ? 'w-full' : ''}`} ref={dropdownRef}>
      <button onClick={() => setIsOpen(!isOpen)} className={`${buttonClasses} z-50`}>
        <div className="flex items-center gap-2">
          {variant === 'sidebar' && <Globe size={18} className="text-zinc-500" />}
          <span className="text-sm">{currentLang.flag}</span>
          <span className="font-bold tracking-wider">{variant === 'sidebar' ? currentLang.full : currentLang.label}</span>
        </div>
        <ChevronIcon size={14} className="opacity-70" />
      </button>

      {isOpen && (
        <div className={`absolute ${dropdownPosition} ${variant === 'sidebar' ? 'left-0 right-0' : 'right-0'} ${dropdownClasses} z-[200] animate-in fade-in zoom-in-95 duration-200 flex flex-col overflow-hidden`}>
          {LANGUAGES.map(l => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); setIsOpen(false); }}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-colors w-full text-left 
                ${lang === l.code 
                  ? (variant === 'auth' ? 'bg-zinc-100 text-[#B30000]' : 'bg-[#C8102E]/20 text-white') 
                  : (variant === 'auth' ? 'hover:bg-zinc-50 text-zinc-600' : 'text-zinc-400 hover:bg-white/5 hover:text-white')}`}
            >
              <span className="text-sm">{l.flag}</span>
              <span>{variant === 'sidebar' || variant === 'auth' ? l.full : l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
