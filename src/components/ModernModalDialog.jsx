import React, { useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  LogOut,
  X,
  Award,
  Smartphone,
  Sparkles,
  Lock,
  ChevronRight
} from 'lucide-react';
import { sound } from '../utils/audio';

/**
 * ModernModalDialog - Replaces native window.alert and window.confirm
 * with a high-end native mobile app-style dialog.
 */
export default function ModernModalDialog({
  isOpen,
  type = 'confirm', // 'confirm' | 'alert' | 'warning' | 'auth_required' | 'exit_app'
  title,
  message,
  confirmText = 'ยืนยัน',
  cancelText = 'ยกเลิก',
  onConfirm,
  onCancel,
  icon: CustomIcon
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (onCancel) onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  // Icon and theme mapping
  const renderIcon = () => {
    if (CustomIcon) {
      return (
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-sm mx-auto mb-3">
          <CustomIcon className="w-6 h-6" />
        </div>
      );
    }

    switch (type) {
      case 'auth_required':
        return (
          <div className="relative mx-auto mb-3 w-14 h-14 rounded-3xl bg-gradient-to-tr from-amber-500/20 to-purple-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shadow-md">
            <Lock className="w-7 h-7" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-black">
              <Sparkles className="w-3 h-3" />
            </span>
          </div>
        );
      case 'exit_app':
        return (
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500 shadow-sm mx-auto mb-3">
            <Smartphone className="w-6 h-6" />
          </div>
        );
      case 'warning':
        return (
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-sm mx-auto mb-3">
            <AlertTriangle className="w-6 h-6" />
          </div>
        );
      case 'alert':
        return (
          <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-sm mx-auto mb-3">
            <Info className="w-6 h-6" />
          </div>
        );
      case 'confirm':
      default:
        return (
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-sm mx-auto mb-3">
            <AlertTriangle className="w-6 h-6" />
          </div>
        );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150 font-['Prompt',sans-serif]"
      onClick={() => {
        if (type === 'alert' && onConfirm) {
          onConfirm();
        } else if (onCancel) {
          onCancel();
        }
      }}
    >
      <div
        className="w-full max-w-sm sm:max-w-md rounded-3xl p-6 shadow-2xl border transition-all text-center relative animate-in zoom-in-95 duration-150"
        style={{
          backgroundColor: 'var(--bg-surface, #121622)',
          borderColor: 'var(--border-subtle, #2A344A)',
          color: 'var(--text-primary, #FFFFFF)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close X (optional, onCancel) */}
        {onCancel && (
          <button
            type="button"
            onClick={() => {
              sound.tap();
              onCancel();
            }}
            className="absolute top-4 right-4 p-1.5 rounded-full opacity-60 hover:opacity-100 hover:bg-slate-500/15 transition-all text-slate-400"
            title="ปิด"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Dialog Icon */}
        {renderIcon()}

        {/* Title */}
        <h3 className="font-bold text-base sm:text-lg mb-1.5 leading-snug">
          {title || (type === 'auth_required' ? 'เข้าสู่ระบบสมาชิกก่อนสั่งซื้อ' : 'แจ้งเตือน')}
        </h3>

        {/* Message */}
        <div className="text-xs sm:text-sm opacity-80 mb-5 leading-relaxed">
          {message}
        </div>

        {/* Special Content for Auth Required */}
        {type === 'auth_required' && (
          <div className="mb-5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-left text-xs space-y-1.5 text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2 font-bold text-amber-500">
              <Award className="w-4 h-4 shrink-0" />
              <span>สิทธิประโยชน์สำหรับสมาชิก</span>
            </div>
            <ul className="text-[11px] opacity-90 space-y-1 list-disc list-inside">
              <li>สะสมแต้มทุกแก้ว แลกเครื่องดื่มฟรีและของรางวัล</li>
              <li>ปลอดภัยด้วยรหัส PIN 4 หลักประจำเบอร์ของคุณ</li>
              <li>ติดตามสถานะคิวการชงแบบเรียลไทม์ได้แม่นยำ</li>
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          {onCancel && type !== 'alert' && (
            <button
              type="button"
              onClick={() => {
                sound.tap();
                onCancel();
              }}
              className="flex-1 py-2.5 sm:py-3 px-4 rounded-2xl border text-xs sm:text-sm font-semibold opacity-80 hover:opacity-100 hover:bg-slate-500/10 transition-all active:scale-95"
              style={{ borderColor: 'var(--border-subtle, #2A344A)' }}
            >
              {cancelText}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sound.tap();
              if (onConfirm) onConfirm();
            }}
            className={`flex-1 py-2.5 sm:py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 ${
              type === 'exit_app'
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/20'
            }`}
          >
            <span>{confirmText}</span>
            {type === 'auth_required' && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
