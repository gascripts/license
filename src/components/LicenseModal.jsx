import React, { useState } from 'react';
import { Key, ShieldCheck, AlertCircle, Calendar, Store, Check, Copy, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRESET_LICENSE_KEYS } from '../data/license';
import { sound } from '../utils/audio';

export default function LicenseModal({ isOpen, onClose }) {
  const { license, isLicenseExpired, activateKey } = useApp();
  const [inputKey, setInputKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen && !isLicenseExpired) return null;

  const handleActivate = (keyToUse) => {
    const key = keyToUse || inputKey;
    setErrorMsg('');
    setSuccessMsg('');
    sound.tap();

    const res = activateKey(key);
    if (!res.valid) {
      setErrorMsg(res.error || 'รหัส License Key ไม่ถูกต้อง');
    } else {
      setSuccessMsg('เปิดใช้งาน License Key เรียบร้อยแล้ว!');
      setInputKey('');
      setTimeout(() => {
        setSuccessMsg('');
        if (onClose) onClose();
      }, 1500);
    }
  };

  const daysRemaining = Math.max(
    0,
    Math.ceil((new Date(license.expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="bg-[#121622] border border-[#2A344A] rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#242C3E] bg-[#161B2B]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 border border-[#F59E0B]/40 flex items-center justify-center text-[#F59E0B]">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">ระบบสิทธิ์การใช้งาน (Software License)</h2>
              <p className="text-[11px] text-[#9CA3AF]">จัดการ Master Key & ลิขสิทธิ์สำหรับเจ้าของร้าน</p>
            </div>
          </div>
          {!isLicenseExpired && onClose && (
            <button
              onClick={() => {
                sound.tap();
                onClose();
              }}
              className="text-[#9CA3AF] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {/* Current License Card */}
          <div
            className={`p-4 rounded-xl border ${
              isLicenseExpired
                ? 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#EF4444]'
                : 'bg-[#181D2C] border-[#252E42] text-white'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-[#9CA3AF] uppercase tracking-wider block mb-1">
                  สถานะลิขสิทธิ์ปัจจุบัน
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-mono text-white">
                    {license.key || 'ยังไม่เปิดใช้งาน'}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      isLicenseExpired
                        ? 'bg-[#EF4444] text-white'
                        : 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30'
                    }`}
                  >
                    {isLicenseExpired ? 'หมดอายุแล้ว' : 'ACTIVE'}
                  </span>
                </div>
              </div>
              <ShieldCheck className={`w-6 h-6 ${isLicenseExpired ? 'text-[#EF4444]' : 'text-[#10B981]'}`} />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-[#252E42] text-xs">
              <div>
                <span className="text-[#9CA3AF] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> วันหมดอายุ:
                </span>
                <span className="font-semibold text-white mt-0.5 block">
                  {new Date(license.expiry).toLocaleDateString('th-TH', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div>
                <span className="text-[#9CA3AF] flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" /> สาขาสูงสุด:
                </span>
                <span className="font-semibold text-white mt-0.5 block">
                  {license.maxBranches || 1} สาขา ({daysRemaining} วันที่เหลือ)
                </span>
              </div>
            </div>
          </div>

          {/* Key Input Section */}
          <div>
            <label className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider block mb-2">
              กรอก License Key ใหม่
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value.toUpperCase())}
                placeholder="เช่น NB-MASTER-2027-SUPER หรือ NB-BIZ-365D..."
                className="flex-1 bg-[#181D2C] border border-[#252E42] rounded-xl px-4 py-2.5 text-xs text-white placeholder-[#6B7280] font-mono focus:border-[#F59E0B] focus:outline-none uppercase"
              />
              <button
                type="button"
                onClick={() => handleActivate()}
                className="px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0B0D13] font-bold text-xs active-press transition-colors shrink-0"
              >
                เปิดใช้งาน
              </button>
            </div>
            {errorMsg && (
              <p className="text-xs text-[#EF4444] mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errorMsg}
              </p>
            )}
            {successMsg && (
              <p className="text-xs text-[#10B981] mt-2 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> {successMsg}
              </p>
            )}
          </div>

          {/* Quick Demo Preset Keys */}
          <div>
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider block mb-2">
              คีย์ตัวอย่างสำหรับทดสอบ (Demo Keys):
            </span>
            <div className="space-y-2">
              {PRESET_LICENSE_KEYS.map((k) => (
                <div
                  key={k.key}
                  className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3 flex items-center justify-between text-xs hover:border-[#3D4761] transition-all"
                >
                  <div>
                    <div className="font-mono font-bold text-white text-[13px]">{k.key}</div>
                    <div className="text-[11px] text-[#9CA3AF]">{k.label}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInputKey(k.key);
                      handleActivate(k.key);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#242D40] hover:bg-[#F59E0B] hover:text-[#0B0D13] text-[#D1D5DB] text-xs font-semibold active-press transition-colors"
                  >
                    ใช้คีย์นี้
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
