import React from 'react';
import {
  CupSoda,
  Store,
  ArrowRight,
  ShieldCheck,
  Award,
  Sparkles,
  ShoppingBag,
  CreditCard,
  ChefHat,
  Lock
} from 'lucide-react';
import { sound } from '../utils/audio';

export default function RoleSelectionModal({ onSelectRole }) {
  const handleChoose = (role) => {
    sound.tap();
    if (role === 'customer') {
      sound.addDrink();
    } else {
      sound.cashRegister();
    }
    if (onSelectRole) {
      onSelectRole(role);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md overflow-y-auto no-scrollbar font-['Prompt',sans-serif]"
    >
      {/* Background Decorative Café Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-purple-500/15 blur-3xl" />
      </div>

      <div
        className="relative z-10 w-full max-w-2xl border rounded-3xl p-5 sm:p-8 space-y-6 shadow-2xl transition-all animate-in fade-in zoom-in-95 duration-200"
        style={{
          backgroundColor: 'var(--bg-surface, #111520)',
          borderColor: 'var(--border-subtle, rgba(255,255,255,0.1))',
          color: 'var(--text-primary, #F8FAFC)'
        }}
      >
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 text-xs font-bold uppercase tracking-wider font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>IAM POS & CAFE PLATFORM</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-['Space_Grotesk'] tracking-tight">
            ยินดีต้อนรับสู่ IAM POS
          </h2>
          <p className="text-xs sm:text-sm opacity-75 max-w-md mx-auto leading-relaxed">
            คุณคือใคร? กรุณาเลือกรูปแบบการใช้งานของคุณในครั้งแรก เพื่อเข้าสู่ระบบที่ตรงกับความต้องการ
          </p>
        </div>

        {/* Two Main Option Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* OPTION 1: CUSTOMER */}
          <div
            onClick={() => handleChoose('customer')}
            className="group relative border rounded-3xl p-5 sm:p-6 flex flex-col justify-between cursor-pointer transition-all hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10 active-press"
            style={{
              backgroundColor: 'var(--bg-card, #161B2B)',
              borderColor: 'var(--border-subtle, rgba(255,255,255,0.1))'
            }}
          >
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center group-hover:scale-105 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all shadow-md">
                  <CupSoda className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-mono">
                  CUSTOMER
                </span>
              </div>

              <div>
                <h3 className="text-lg font-black font-['Space_Grotesk'] text-amber-500 group-hover:text-amber-400 transition-colors">
                  ฉันคือ ลูกค้า (Customer)
                </h3>
                <p className="text-xs opacity-75 mt-1 leading-relaxed">
                  สั่งเครื่องดื่มออนไลน์ สะสมแต้มรับแก้วฟรี และติดตามลำดับคิวสด
                </p>
              </div>

              {/* Feature Highlights */}
              <ul className="space-y-1.5 text-xs opacity-80 pt-1">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>ดูเมนูเครื่องดื่ม & สั่งล่วงหน้า</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>สะสมแสตมป์ครบ 10 แก้ว ฟรี 1 แก้ว</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>สแกนชำระเงิน & ดูคิวแบบ Realtime</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              className="mt-6 w-full py-3 rounded-2xl bg-amber-500 group-hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>เข้าสู่หน้าสั่งเครื่องดื่ม</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* OPTION 2: SHOP OWNER & STAFF */}
          <div
            onClick={() => handleChoose('shop')}
            className="group relative border rounded-3xl p-5 sm:p-6 flex flex-col justify-between cursor-pointer transition-all hover:border-purple-500 hover:shadow-xl hover:shadow-purple-500/10 active-press"
            style={{
              backgroundColor: 'var(--bg-card, #161B2B)',
              borderColor: 'var(--border-subtle, rgba(255,255,255,0.1))'
            }}
          >
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-500/30 text-purple-600 dark:text-purple-300 flex items-center justify-center group-hover:scale-105 group-hover:bg-purple-600 group-hover:text-white transition-all shadow-md">
                  <Store className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30 font-mono">
                  STAFF & OWNER
                </span>
              </div>

              <div>
                <h3 className="text-lg font-black font-['Space_Grotesk'] text-purple-600 dark:text-purple-400 group-hover:text-purple-300 transition-colors">
                  ฉันคือ เจ้าของร้าน / พนักงาน
                </h3>
                <p className="text-xs opacity-75 mt-1 leading-relaxed">
                  ระบบแคชเชียร์ขายหน้าร้าน (POS) จัดการคลังสต็อก วัตถุดิบ และสาขา
                </p>
              </div>

              {/* Feature Highlights */}
              <ul className="space-y-1.5 text-xs opacity-80 pt-1">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span>แคชเชียร์ขายหน้าร้าน & พิมพ์สลิป 80mm</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span>ตัดสต็อกวัตถุดิบอัตโนมัติตามสูตรชง</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span>จัดการสาขา พนักงาน & สรุปยอดขาย</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              className="mt-6 w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>เข้าสู่ระบบจัดการหน้าร้าน</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Persistence Notice */}
        <div className="pt-2 text-center border-t border-slate-500/20">
          <div className="inline-flex items-center gap-1.5 text-[11px] opacity-70">
            <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>
              ระบบจะจดจำบทบาทที่คุณเลือกไว้โดยอัตโนมัติ จนกว่าคุณจะกดออกจากระบบ (Logout)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
