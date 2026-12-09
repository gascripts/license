import React from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const HotelPlatformToast = () => {
  const { toastMessage } = useHotelPlatform();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <div
        className={`pointer-events-auto flex items-center gap-3 p-4 rounded-2xl shadow-2xl border backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-200 ${
          toastMessage.type === 'success'
            ? 'bg-slate-900/95 border-emerald-500/40 text-emerald-300'
            : 'bg-slate-900/95 border-rose-500/40 text-rose-300'
        }`}
      >
        {toastMessage.type === 'success' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
        )}
        <span className="text-xs font-semibold text-slate-100 flex-1 leading-snug">
          {toastMessage.message}
        </span>
      </div>
    </div>
  );
};
