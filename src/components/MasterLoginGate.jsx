import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  AlertCircle,
  RefreshCw,
  Send,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { getOwnerEmail, sendOwnerMagicLink, signInOwner } from '../services/ownerAuthService';

export function MasterLoginGate({ onAuthenticated }) {
  const ownerEmail = getOwnerEmail();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingLink, setSendingLink] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await signInOwner(ownerEmail, password);
      if (res.success) {
        onAuthenticated(res.session);
      } else {
        setError(res.error);
      }
    } catch (err) {
      setError(err.message || 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    setError('');
    setNotice('');
    setSendingLink(true);
    try {
      const res = await sendOwnerMagicLink(ownerEmail);
      if (res.success) {
        setNotice(`ส่งลิงก์เข้าสู่ระบบไปที่ ${ownerEmail} แล้ว กรุณาตรวจสอบอีเมล`);
      } else {
        setError(res.error);
      }
    } finally {
      setSendingLink(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-['Prompt',sans-serif]">
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative z-10">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 p-0.5 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="w-10 h-10 text-amber-400" />
            </div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
            LICENSAPP OWNER PORTAL
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            เข้าสู่ระบบด้วยบัญชีเจ้าของเท่านั้น (Supabase Auth)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{notice}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              Owner Email
            </label>
            <div className="w-full bg-slate-800/50 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-300 font-mono flex items-center justify-between gap-2">
              <span className="truncate">{ownerEmail}</span>
              <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              อีเมลนี้ถูกล็อกไว้ในระบบ เปลี่ยนได้ผ่าน VITE_OWNER_EMAIL เท่านั้น
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              รหัสผ่าน (Password)
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="ระบุรหัสผ่านของบัญชีเจ้าของ"
                className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl px-4 py-2.5 pr-11 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-semibold text-sm transition-all duration-200 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  เข้าสู่ระบบเจ้าของ
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-4">
          <button
            type="button"
            onClick={handleMagicLink}
            disabled={sendingLink}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-slate-300 border border-slate-700/70 text-xs font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {sendingLink ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            ส่ง Magic Link ทางอีเมลแทน
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 space-y-2 text-[11px] text-slate-500">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            สิทธิ์ถูกตรวจที่ Supabase ทุกครั้ง ไม่เก็บรหัสผ่านในเบราว์เซอร์
          </p>
          <p className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ต้องมีอีเมลนี้อยู่ในตาราง platform_admins (role = owner)
          </p>
        </div>
      </div>
    </div>
  );
}
