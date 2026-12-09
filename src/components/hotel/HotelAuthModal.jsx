import React, { useState } from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import { X, Key, ShieldCheck, User, Lock, Sparkles, Building2 } from 'lucide-react';
import { playSound } from '../../utils/audio';

export const HotelAuthModal = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, login, hotels } = useHotelPlatform();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = login(username, password, licenseKey);
    if (res.success) {
      setIsAuthModalOpen(false);
      setUsername('');
      setPassword('');
      setLicenseKey('');
    } else {
      setErrorMsg('ข้อมูลเข้าสู่ระบบไม่ถูกต้อง โปรดตรวจสอบ Username, Password และ License Key');
    }
  };

  const handleFillDemo = (hotel) => {
    playSound('tap');
    setUsername(hotel.username);
    setPassword(hotel.password);
    setLicenseKey(hotel.licenseKey);
    setErrorMsg('');
  };

  const handleFillSuperAdmin = () => {
    playSound('tap');
    setUsername('superadmin');
    setPassword('master123');
    setLicenseKey('MASTER-HOTELTH-SUPERKEY');
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">เข้าสู่ระบบหลังบ้าน (PMS Login)</h3>
              <p className="text-xs text-slate-400">ระบุ User, Pass และ License Key ของที่พัก</p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-slate-400 block mb-1 font-medium">Username *</label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100">
              <User className="w-4 h-4 text-indigo-400 shrink-0" />
              <input
                type="text"
                required
                placeholder="เช่น admin หรือ grandadmin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-transparent w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 font-medium">Password *</label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100">
              <Lock className="w-4 h-4 text-indigo-400 shrink-0" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-transparent w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 font-medium">License Key ประจำที่พัก *</label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100">
              <Key className="w-4 h-4 text-amber-400 shrink-0" />
              <input
                type="text"
                required
                placeholder="HOTEL-XXXX-XXXX-KEY"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                className="bg-transparent w-full text-xs font-mono font-bold focus:outline-none text-amber-300 uppercase"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition active:scale-95 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" /> เข้าสู่ระบบจัดการหลังบ้าน
          </button>

          {/* Quick Demo Autofill Bar */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <span className="text-[10px] text-slate-500 block text-center font-medium">
              💡 คลิกเพื่อทดสอบล็อกอินตัวอย่างแบบ 1-Click:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {hotels.slice(0, 2).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleFillDemo(h)}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-left text-slate-300 truncate"
                >
                  🏢 {h.name.split(' ')[0]} ({h.username})
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleFillSuperAdmin}
              className="w-full p-2 rounded-lg bg-amber-950/20 hover:bg-amber-950/40 border border-amber-900/40 text-[10px] text-amber-300 font-semibold"
            >
              👑 ล็อกอิน Master Super Admin (ออก License Key)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
