import React from 'react';
import { X, Play, Trash2, Clock, ShoppingBag, User, Pause } from 'lucide-react';
import { sound } from '../utils/audio';

export default function HeldOrdersModal({
  isOpen,
  onClose,
  heldOrders = [],
  onRecall,
  onDelete
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-[#121622] border border-slate-200 dark:border-[#2A344A] rounded-2xl w-full max-w-lg p-5 space-y-4 text-slate-900 dark:text-white shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#242C3E] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <Pause className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                รายการบิลที่พักไว้ (Held Orders)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                มี {heldOrders.length} บิลที่พักไว้ สามารถกดดึงบิลกลับมาคิดเงินต่อได้ทันที
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Held Orders */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {heldOrders.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#1A1F2E] flex items-center justify-center mx-auto mb-2 text-slate-400">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold">ไม่มีบิลที่พักไว้ในขณะนี้</p>
              <p className="text-xs text-slate-400 mt-0.5">เมื่อกด "พักบิล" ในตะกร้า รายการจะมาแสดงที่นี่</p>
            </div>
          ) : (
            heldOrders.map((h) => (
              <div
                key={h.id}
                className="bg-slate-50 dark:bg-[#181D2C] border border-slate-200 dark:border-[#252E42] rounded-xl p-3.5 flex flex-col gap-2 hover:border-amber-500/40 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {h.customerName}
                      </span>
                      <span className="text-[10px] px-2 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">
                        {h.totalCups} แก้ว
                      </span>
                    </div>
                    {h.note && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 italic mt-0.5">
                        โน้ต: {h.note}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>พักเมื่อ {h.displayTime || new Date(h.heldAt).toLocaleTimeString('th-TH')}</span>
                      </span>
                      {h.staffName && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{h.staffName}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-black text-amber-500 tabular-nums">
                      {h.totalAmount} ฿
                    </div>
                  </div>
                </div>

                {/* Items Summary Snippet */}
                <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-white dark:bg-[#121622] rounded-lg p-2 border border-slate-200 dark:border-[#242B3D] truncate">
                  {h.cart.map((it) => `${it.name} (${it.quantity})`).join(' • ')}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      onDelete(h.id);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ลบบิล</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      onRecall(h.id);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 active-press transition-colors shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>ดึงบิลกลับมา (Recall)</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-[#242C3E] text-right">
          <button
            type="button"
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-[#252E42] text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-300 dark:hover:bg-[#2D3850] transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
