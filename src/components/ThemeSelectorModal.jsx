import React from 'react';
import { X, Check, Moon, Sun, Sparkles, Clock3, Palette } from 'lucide-react';
import { THEME_PRESETS } from '../utils/theme';
import { sound } from '../utils/audio';

const ThemeIcon = ({ iconName, className = 'w-4 h-4' }) => {
  switch (iconName) {
    case 'Moon':
      return <Moon className={className} />;
    case 'Sun':
      return <Sun className={className} />;
    case 'Clock3':
      return <Clock3 className={className} />;
    default:
      return <Sparkles className={className} />;
  }
};

export default function ThemeSelectorModal({ isOpen, onClose, currentTheme, onSelectTheme }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#131722] border border-slate-200 dark:border-[#2A344A] rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900 dark:text-white">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-[#242C3E] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">เลือกธีมร้านค้า (Theme & Pastel Palettes)</h3>
              <p className="text-[11px] text-slate-500 dark:text-[#9CA3AF]">
                เลือกเฉดสีพาสเทล หรือโหมดมืด/สว่าง ให้เข้ากับสไตล์แบรนด์ร้านของคุณ
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto p-1">
          {THEME_PRESETS.map((preset) => {
            const isActive = currentTheme === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  sound.tap();
                  onSelectTheme(preset.id);
                }}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border text-left transition-all active-press ${
                  isActive
                    ? 'border-purple-600 ring-2 ring-purple-600/30 bg-purple-50/50 dark:bg-purple-900/20'
                    : 'border-slate-200 dark:border-[#242C3E] bg-slate-50 dark:bg-[#181D2C] hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {/* Color Swatch Circle */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-black/10 shadow-xs"
                  style={{ backgroundColor: preset.color }}
                >
                  <ThemeIcon
                    iconName={preset.icon}
                    className={`w-5 h-5 ${preset.isDark ? 'text-amber-400' : 'text-slate-700'}`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-xs truncate text-slate-900 dark:text-white">
                      {preset.name}
                    </span>
                    {isActive && (
                      <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-[#9CA3AF] line-clamp-1 mt-0.5">
                    {preset.desc}
                  </p>
                  <span className="inline-block text-[9px] font-bold px-1.5 py-0.2 rounded mt-1.5 bg-slate-200 dark:bg-[#252E42] text-slate-700 dark:text-slate-300">
                    {preset.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-200 dark:border-[#242C3E] flex justify-between items-center text-xs">
          <span className="text-[11px] text-slate-500">
            ธีมปัจจุบัน: <strong>{THEME_PRESETS.find((p) => p.id === currentTheme)?.name || currentTheme}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl active-press transition-colors shadow-md shadow-purple-600/20"
          >
            ตกลง
          </button>
        </div>
      </div>
    </div>
  );
}
