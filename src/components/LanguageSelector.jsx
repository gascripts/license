import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { LANGUAGES } from '../utils/i18n';
import { sound } from '../utils/audio';
import { useApp } from '../context/AppContext';

export default function LanguageSelector({
  language: propLang,
  onLanguageChange: propOnChange,
  compact = false,
  className = ''
}) {
  const appContext = useApp?.() || {};
  const currentLangCode = propLang || appContext.language || 'th';
  const handleLanguageChange = propOnChange || appContext.setLanguage;

  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);

  const activeLang = LANGUAGES.find((l) => l.code === currentLangCode) || LANGUAGES[0];

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 180;
    // Align with right edge of button
    let left = rect.right - menuWidth;
    if (left < 10) left = 10;
    if (left + menuWidth > window.innerWidth - 10) {
      left = window.innerWidth - menuWidth - 10;
    }
    setCoords({
      top: Math.round(rect.bottom + 6),
      left: Math.round(left)
    });
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      const handleResizeOrScroll = () => {
        updatePosition();
      };
      window.addEventListener('resize', handleResizeOrScroll, { passive: true });
      window.addEventListener('scroll', handleResizeOrScroll, { passive: true });
      return () => {
        window.removeEventListener('resize', handleResizeOrScroll);
        window.removeEventListener('scroll', handleResizeOrScroll);
      };
    }
  }, [isOpen]);

  const handleSelect = (code) => {
    sound.tap();
    if (handleLanguageChange) {
      handleLanguageChange(code);
    }
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block text-left ${className}`}>
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          sound.tap();
          setIsOpen(!isOpen);
        }}
        className={`flex items-center gap-1.5 rounded-xl border transition-all active:scale-95 cursor-pointer shadow-xs select-none ${
          compact
            ? 'px-2 py-1.5 text-xs bg-white/90 dark:bg-[#1A1F2E] border-slate-200 dark:border-[#2A344A] text-slate-700 dark:text-[#E2E8F0] hover:border-amber-500/50'
            : 'px-2.5 py-1.5 text-xs font-semibold bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:border-amber-500/50'
        }`}
        title="เปลี่ยนภาษา (Change Language / 切换语言)"
        aria-label="Change Language"
        aria-expanded={isOpen}
      >
        <span className="text-sm leading-none">{activeLang.flag}</span>
        <span className="text-[11px] font-bold font-mono tracking-wider">{activeLang.short}</span>
        <ChevronDown className={`w-3 h-3 opacity-60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Render Dropdown Directly into document.body via React Portal to bypass ALL clipping & z-index issues */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div className="portal-language-dropdown font-['Prompt',sans-serif]">
          {/* Backdrop (Catches outside clicks cleanly on touch & desktop) */}
          <div
            className="fixed inset-0 z-[999998] bg-black/20 dark:bg-black/40 backdrop-blur-[0.5px] cursor-default"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
          />

          {/* Floating Dropdown Menu (Guaranteed to be above EVERYTHING on the page) */}
          <div
            className="fixed z-[999999] w-44 rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-[#2E384D] shadow-2xl p-1.5 animate-in fade-in zoom-in-95 duration-150 select-none"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2.5 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/80 mb-1">
              <span className="flex items-center gap-1">
                <Globe className="w-3 h-3 text-amber-500" />
                <span>Language / 语言</span>
              </span>
            </div>

            <div className="space-y-0.5">
              {LANGUAGES.map((lang) => {
                const isSelected = lang.code === currentLangCode;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelect(lang.code)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base leading-none">{lang.flag}</span>
                      <span className="truncate">{lang.label}</span>
                    </div>
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 stroke-[3] text-slate-950 shrink-0" />
                    ) : (
                      <span className="text-[10px] font-mono opacity-50 uppercase">{lang.short}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
