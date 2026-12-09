import React from 'react';
import {
  X,
  Download,
  Share,
  PlusSquare,
  CheckCircle2,
  Smartphone,
  Monitor,
  Sparkles,
  ExternalLink,
  Laptop,
  Store,
  Layers
} from 'lucide-react';
import { sound } from '../utils/audio';

export default function InstallAppModal({
  isOpen,
  onClose,
  appName = 'IAM POS',
  appIcon = '/icon-192.png',
  platform = 'other',
  onNativeInstall,
  hasNativePrompt = false,
  isInstalled = false
}) {
  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="border rounded-3xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl transition-all max-h-[90vh] overflow-y-auto no-scrollbar font-['Prompt',sans-serif]"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        {/* Header */}
        <div
          className="flex justify-between items-start border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-md border border-amber-500/30 p-1 bg-slate-900 shrink-0">
              <img src={appIcon} alt={appName} className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-base sm:text-lg leading-tight text-amber-500">{appName}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  PWA APP
                </span>
              </div>
              <p className="text-xs opacity-70 mt-0.5">ติดตั้งเป็นแอปไอคอนลงหน้าจอมือถือของคุณ</p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="opacity-70 hover:opacity-100 p-1.5 rounded-xl hover:bg-slate-500/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current URL Notice for Multi-URL Support */}
        <div
          className="p-3 rounded-2xl border text-xs flex items-center gap-2"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <Store className="w-4 h-4 text-amber-500 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-slate-200">สร้างไอคอนแอปประจำร้าน:</div>
            <div className="font-mono text-[11px] text-amber-400 truncate">{appName} ({currentUrl})</div>
          </div>
        </div>

        {/* Informative notice if already installed: You can still install another page/store */}
        {isInstalled && (
          <div className="border rounded-2xl p-3 bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2.5">
            <Layers className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-bold">ระบบรองรับการติดตั้งหลายร้าน / หลาย URL แยกกัน</div>
              <div className="opacity-80 text-[11px]">
                คุณสามารถทำตามขั้นตอนด้านล่างเพื่อเพิ่มไอคอนของหน้านี้เป็นแอปแยกอีกหนึ่งไอคอนบนหน้าจอหลักได้ทันที
              </div>
            </div>
          </div>
        )}

        {/* Native 1-Click Install Button (When available in Chrome / Edge / Android) */}
        {hasNativePrompt && (
          <button
            type="button"
            onClick={async () => {
              sound.cashRegister();
              if (onNativeInstall) {
                await onNativeInstall();
              }
              onClose();
            }}
            className="w-full py-3.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>ติดตั้งแอปลงหน้าจอทันที (Install Now)</span>
          </button>
        )}

        {/* Platform Guides: ALWAYS visible so users on different URLs or iOS can install anytime */}
        <div className="space-y-3 text-xs">
          {platform === 'ios' ? (
            /* iOS Safari Instructions */
            <div
              className="border rounded-2xl p-4 space-y-3"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="font-bold text-sm flex items-center gap-2 text-amber-500">
                <Smartphone className="w-4 h-4" />
                <span>วิธีติดตั้งบน iPhone / iPad (Safari)</span>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <div>
                    แตะที่ปุ่ม <span className="font-bold inline-flex items-center gap-1 bg-slate-500/15 px-1.5 py-0.5 rounded text-amber-500"><Share className="w-3 h-3 inline" /> แชร์ (Share)</span> ที่แถบเมนูด้านล่างของ Safari
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <div>
                    เลื่อนหน้าจอลงมาแล้วเลือกเมนู <span className="font-bold inline-flex items-center gap-1 bg-slate-500/15 px-1.5 py-0.5 rounded text-amber-500"><PlusSquare className="w-3 h-3 inline text-amber-500" /> "เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <div>
                    ตรวจชื่อร้าน <strong className="text-amber-400 font-bold">"{appName}"</strong> แล้วแตะปุ่ม <span className="font-bold text-emerald-400">"เพิ่ม" (Add)</span> มุมขวาบน จะมีไอคอนแอปปรากฏบนหน้าจอมือถือของคุณทันที!
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Android / Chrome / Edge Instructions */
            <div
              className="border rounded-2xl p-4 space-y-3"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="font-bold text-sm flex items-center gap-2 text-amber-500">
                <Monitor className="w-4 h-4" />
                <span>วิธีติดตั้งบน Android, Windows & Mac</span>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <div>
                    <strong>บนมือถือ Android (Chrome):</strong> แตะที่เมนูจุดสามจุด <strong className="text-amber-500">(⋮)</strong> ด้านขวาบน แล้วเลือก <strong>"ติดตั้งแอป" (Install App)</strong> หรือ <strong>"เพิ่มลงในหน้าจอหลัก" (Add to Home screen)</strong>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <div>
                    <strong>บนคอมพิวเตอร์ (Chrome / Edge):</strong> คลิกไอคอน <strong>ติดตั้งแอป (⊕ หรือ 💻)</strong> ที่อยู่บริเวณแถบกรอก URL ด้านบนขวาของเบราว์เซอร์
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Benefits Banner */}
          <div
            className="border rounded-2xl p-3.5 space-y-1.5"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="font-bold text-xs flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ข้อดีของการติดตั้งเป็นแอป</span>
            </div>
            <ul className="list-disc list-inside text-[11px] opacity-75 space-y-0.5">
              <li>เปิดใช้งานเต็มหน้าจอ ไร้แถบ URL หรือบาร์เบราว์เซอร์กวนใจ</li>
              <li>เปิดร้านนี้ได้ทันทีจากหน้าจอโฮม ไม่ต้องพิมพ์ URL ใหม่ทุกครั้ง</li>
              <li>โหลดเร็วขึ้นและรองรับการทำงานออฟไลน์</li>
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.tap();
            onClose();
          }}
          className="w-full py-2.5 rounded-xl border text-xs font-semibold hover:border-amber-500/50 transition-colors"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          เข้าใจแล้ว / ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
}
