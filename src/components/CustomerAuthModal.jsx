import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  User,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Gift,
  Award,
  KeyRound,
  ShieldCheck,
  Settings,
  RefreshCw,
  Clock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Save,
  HelpCircle,
  Smartphone,
  Copy,
  Check,
  Edit2,
  QrCode,
  Coffee
} from 'lucide-react';
import {
  loginWithPhone,
  loginWithGoogle,
  loginWithFacebook,
  loginWithLine,
  logoutCustomer,
  sendPhoneOtpApi,
  getSocialAuthConfig,
  saveSocialAuthConfig,
  updateCustomerProfile
} from '../services/customerAuthService';

export default function CustomerAuthModal({
  isOpen,
  onClose,
  currentCustomer,
  onLoginSuccess
}) {
  // Tabs: 'social' or 'phone'
  const [activeTab, setActiveTab] = useState('social');
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [phoneStep, setPhoneStep] = useState('input'); // 'input' | 'otp'
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpMessage, setOtpMessage] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Profile Edit states
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameInput, setEditNameInput] = useState('');
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [editPhoneInput, setEditPhoneInput] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  // Social API Config for SMS OTP toggle check
  const apiConfig = getSocialAuthConfig();

  // Timer countdown effect for OTP
  useEffect(() => {
    let interval = null;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [otpTimer]);

  if (!isOpen) return null;

  // Format seconds to mm:ss
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Step 1: Send SMS OTP
  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    const clean = phoneInput.replace(/[^0-9]/g, '');
    if (clean.length < 9) {
      setErrorMessage('กรุณากรอกเบอร์โทรศัพท์มือถือ 9-10 หลัก');
      return;
    }

    setIsLoading(true);
    setLoadingText('กำลังส่งรหัส OTP ผ่าน SMS Gateway...');
    setErrorMessage('');
    try {
      const res = await sendPhoneOtpApi(clean);
      setPhoneStep('otp');
      setOtpTimer(180); // 3 minutes countdown
      setOtpMessage(res.message);
    } catch (err) {
      setErrorMessage(err.message || 'ไม่สามารถส่งรหัส OTP ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
      setLoadingText('');
    }
  };

  // Step 2: Verify SMS OTP & Login
  const handleVerifyOtpAndLogin = async (e) => {
    if (e) e.preventDefault();
    const clean = phoneInput.replace(/[^0-9]/g, '');
    const cleanOtp = otpInput.trim();

    if (!cleanOtp || cleanOtp.length < 6) {
      setErrorMessage('กรุณาระบุรหัส OTP 6 หลัก');
      return;
    }

    setIsLoading(true);
    setLoadingText('กำลังยืนยันรหัส OTP...');
    setErrorMessage('');
    try {
      const customer = await loginWithPhone({
        phone: clean,
        name: nameInput,
        otp: cleanOtp
      });
      if (onLoginSuccess) onLoginSuccess(customer);
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'รหัส OTP ไม่ถูกต้องหรือหมดอายุ');
    } finally {
      setIsLoading(false);
      setLoadingText('');
    }
  };

  // Quick Direct Phone Login (when OTP is disabled or bypassed)
  const handleDirectPhoneSubmit = async (e) => {
    if (e) e.preventDefault();
    const clean = phoneInput.replace(/[^0-9]/g, '');
    if (clean.length < 9) {
      setErrorMessage('กรุณากรอกเบอร์โทรศัพท์มือถือ 9-10 หลัก');
      return;
    }

    setIsLoading(true);
    setLoadingText('กำลังเข้าสู่ระบบด้วยเบอร์โทรศัพท์...');
    setErrorMessage('');
    try {
      const customer = await loginWithPhone({
        phone: clean,
        name: nameInput,
        bypassOtp: !apiConfig.smsOtpEnabled
      });
      if (onLoginSuccess) onLoginSuccess(customer);
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setIsLoading(false);
      setLoadingText('');
    }
  };

  // Real Social Login API Handlers
  const handleSocialLogin = async (provider) => {
    setIsLoading(true);
    setErrorMessage('');
    if (provider === 'line') setLoadingText('กำลังเชื่อมต่อ LINE Login API & LIFF...');
    else if (provider === 'google') setLoadingText('กำลังเปิด Google Identity Services...');
    else if (provider === 'facebook') setLoadingText('กำลังเชื่อมต่อ Facebook JavaScript SDK...');

    try {
      let customer = null;
      if (provider === 'google') {
        customer = await loginWithGoogle();
      } else if (provider === 'facebook') {
        customer = await loginWithFacebook();
      } else if (provider === 'line') {
        customer = await loginWithLine();
      }

      if (customer) {
        if (onLoginSuccess) onLoginSuccess(customer);
        onClose();
      }
    } catch (err) {
      console.warn(`[SocialAuth] Error logging in with ${provider}:`, err);
      setErrorMessage(err.message || `เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย ${provider}`);
    } finally {
      setIsLoading(false);
      setLoadingText('');
    }
  };

  const handleLogout = () => {
    logoutCustomer();
    if (onLoginSuccess) onLoginSuccess(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in font-['Prompt',sans-serif]">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-scale-up">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {currentCustomer ? 'ข้อมูลสมาชิกของคุณ' : 'เข้าสู่ระบบสมาชิก & สะสมแต้ม'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {currentCustomer ? 'สะสมแต้ม 10 แก้ว ฟรี 1 แก้ว' : 'Official Social Login API & Phone SMS'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* ALREADY LOGGED IN VIEW - DIGITAL VIP MEMBERSHIP CARD */}
          {currentCustomer ? (
            <div className="space-y-4 font-['Prompt',sans-serif]">
              {/* Notice */}
              {profileNotice && (
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{profileNotice}</span>
                </div>
              )}

              {/* VIP Member Pass Card */}
              <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-amber-500/40 p-5 shadow-2xl relative overflow-hidden space-y-4">
                {/* Background Glow */}
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

                {/* Card Top: Store Badge & Tier */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                      IAM POS VIP MEMBERSHIP
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-bold text-white shadow-xs"
                      style={{
                        backgroundColor:
                          currentCustomer.provider === 'line'
                            ? '#06C755'
                            : currentCustomer.provider === 'facebook'
                            ? '#1877F2'
                            : currentCustomer.provider === 'google'
                            ? '#EA4335'
                            : '#F59E0B'
                      }}
                    >
                      {currentCustomer.provider === 'line'
                        ? 'LINE Verified'
                        : currentCustomer.provider === 'facebook'
                        ? 'Facebook'
                        : currentCustomer.provider === 'google'
                        ? 'Google'
                        : 'Phone SMS'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-[10px]">
                      {currentCustomer.tier || 'Member'}
                    </span>
                  </div>
                </div>

                {/* Card Profile Info & Avatar */}
                <div className="flex items-start gap-3.5">
                  <div className="relative shrink-0">
                    {currentCustomer.avatar ? (
                      <img
                        src={currentCustomer.avatar}
                        alt={currentCustomer.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/80 shadow-md"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-400/50 flex items-center justify-center font-bold text-2xl shadow-inner">
                        {currentCustomer.name?.charAt(0) || 'U'}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    {/* Display Name / Inline Name Edit */}
                    {!isEditingName ? (
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-black text-white truncate max-w-[180px]">
                            {currentCustomer.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => {
                              setEditNameInput(currentCustomer.name?.startsWith('สมาชิก LINE') ? '' : (currentCustomer.name || ''));
                              setIsEditingName(true);
                            }}
                            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition cursor-pointer"
                            title="แก้ไขชื่อของคุณ"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {currentCustomer.name && (currentCustomer.name.includes('สมาชิก LINE (') || currentCustomer.name.startsWith('สมาชิก LINE')) && (
                          <div className="mt-1.5 p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-[11px] text-amber-300 flex items-center justify-between gap-1.5 animate-pulse">
                            <span>👋 พิมพ์ชื่อของคุณเพื่อแสดงบนบัตร:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditNameInput('');
                                setIsEditingName(true);
                              }}
                              className="px-2 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0 cursor-pointer"
                            >
                              ✏️ พิมพ์ชื่อคุณ
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 py-0.5">
                        <input
                          type="text"
                          value={editNameInput}
                          onChange={(e) => setEditNameInput(e.target.value)}
                          placeholder="ระบุชื่อของคุณ"
                          className="bg-slate-900 border border-amber-500 rounded-lg px-2 py-1 text-xs text-white focus:outline-none w-full"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editNameInput.trim()) {
                              updateCustomerProfile({ name: editNameInput.trim() });
                              setProfileNotice('บันทึกชื่อเรียบร้อยแล้ว');
                              setTimeout(() => setProfileNotice(''), 3000);
                            }
                            setIsEditingName(false);
                          }}
                          className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0 cursor-pointer"
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingName(false)}
                          className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 text-[10px] shrink-0 cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    )}

                    {/* Member ID with 1-click Copy */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-slate-400">
                        รหัส: <strong className="text-amber-300 font-bold">{currentCustomer.memberId || currentCustomer.id}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const idToCopy = currentCustomer.memberId || currentCustomer.id;
                          navigator.clipboard?.writeText(idToCopy);
                          setCopiedId(true);
                          setTimeout(() => setCopiedId(false), 2000);
                        }}
                        className="text-slate-500 hover:text-amber-400 transition p-0.5 cursor-pointer"
                        title="คัดลอกรหัสสมาชิก"
                      >
                        {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>

                    {/* Phone Number / Inline Phone Edit */}
                    {!isEditingPhone ? (
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 font-mono">
                        <Smartphone className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{currentCustomer.phone ? currentCustomer.phone : 'ยังไม่ได้ระบุเบอร์โทร'}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditPhoneInput(currentCustomer.phone || '');
                            setIsEditingPhone(true);
                          }}
                          className="text-[10px] text-amber-400 hover:underline ml-1 cursor-pointer"
                        >
                          {currentCustomer.phone ? 'แก้ไข' : '+ เพิ่มเบอร์'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 py-0.5">
                        <input
                          type="tel"
                          value={editPhoneInput}
                          onChange={(e) => setEditPhoneInput(e.target.value)}
                          placeholder="0812345678"
                          className="bg-slate-900 border border-amber-500 rounded-lg px-2 py-1 text-xs text-white focus:outline-none w-full font-mono"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const clean = editPhoneInput.replace(/[^0-9]/g, '');
                            if (clean.length >= 9) {
                              updateCustomerProfile({ phone: clean });
                              setProfileNotice('ผูกเบอร์โทรศัพท์เรียบร้อยแล้ว');
                              setTimeout(() => setProfileNotice(''), 3000);
                            }
                            setIsEditingPhone(false);
                          }}
                          className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0 cursor-pointer"
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingPhone(false)}
                          className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 text-[10px] shrink-0 cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    )}

                    {/* Member Since & Registered Status */}
                    <div className="text-[10px] text-emerald-400 flex items-center gap-1 pt-0.5 font-medium">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>สมัครสมาชิกในระบบแล้ว • สะสมแต้มได้ทันที</span>
                    </div>
                  </div>
                </div>

                {/* Welcome Bonus Notice */}
                <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
                  <Gift className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="text-[11px] leading-tight">
                    <strong>สิทธิประโยชน์สมาชิก:</strong> รับแต้มสะสมต้อนรับสมาชิกใหม่แล้ว 1 ดวง! (สะสมครบ 10 แก้ว แลกฟรี 1 แก้ว)
                  </div>
                </div>

                {/* 10-Cup Visual Stamp Track */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">ความคืบหน้าบัตรสะสมแสตมป์:</span>
                    <strong className="text-amber-400 font-mono font-black">
                      {currentCustomer.stamps || 1} / 10 แก้ว
                    </strong>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const isStamped = idx < (currentCustomer.stamps || 1);
                      return (
                        <div
                          key={idx}
                          className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all ${
                            isStamped
                              ? 'bg-amber-500 border-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20'
                              : 'bg-slate-900 border-slate-800 text-slate-600'
                          }`}
                        >
                          <Coffee className={`w-3.5 h-3.5 ${isStamped ? 'text-slate-950' : 'text-slate-700'}`} />
                          <span className="text-[9px] mt-0.5 font-mono">{idx + 1}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stats 3 Columns */}
                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-850 text-center">
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">ดวงแต้มสะสม</div>
                    <div className="text-sm font-black text-amber-400 font-mono mt-0.5">
                      {currentCustomer.stamps || 1} แก้ว
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">คะแนนสะสม</div>
                    <div className="text-sm font-black text-sky-400 font-mono mt-0.5">
                      {currentCustomer.points || 10} pts
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">สิทธิ์แก้วฟรี</div>
                    <div className="text-sm font-black text-emerald-400 font-mono mt-0.5">
                      {currentCustomer.freeCupsEarned || 0} แก้ว
                    </div>
                  </div>
                </div>

                {/* Digital Barcode / QR Box for Cashier POS */}
                <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center space-y-2">
                  <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-amber-400" />
                    <span>แสดงรหัสนี้ให้แคชเชียร์สแกนรับแต้มหน้าร้าน:</span>
                  </div>
                  {/* Stylized Barcode Graphic */}
                  <div className="bg-white p-2.5 rounded-xl inline-block shadow-inner mx-auto">
                    <div className="flex items-center justify-center gap-[3px] h-9 px-4">
                      {Array.from({ length: 32 }).map((_, i) => (
                        <div
                          key={i}
                          className="bg-black h-full rounded-xs"
                          style={{
                            width: (i % 3 === 0 ? '3px' : i % 2 === 0 ? '2px' : '1px')
                          }}
                        />
                      ))}
                    </div>
                    <div className="text-slate-900 font-mono font-black text-xs tracking-widest mt-1">
                      {currentCustomer.memberId || currentCustomer.id}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition"
                >
                  สั่งเครื่องดื่มต่อ
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-rose-950/40 border border-slate-700 hover:border-rose-700/50 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>ออกจากระบบ</span>
                </button>
              </div>
            </div>
          ) : (
            /* NOT LOGGED IN: SOCIAL & PHONE LOGIN OPTIONS */
            <div className="space-y-4">
              {/* Error Notice */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-400 flex items-start gap-2 animate-fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-snug">{errorMessage}</span>
                </div>
              )}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2.5 animate-pulse">
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                  <span>{loadingText || 'กำลังประมวลผล...'}</span>
                </div>
              )}

              {/* Quick 1-Click Social Sign-in Buttons */}
              <div className="space-y-2.5">
                {/* 1. LINE Login API Button */}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSocialLogin('line')}
                  className="w-full py-3 px-4 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md shadow-emerald-900/20 active:scale-98 transition cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 4.269 8.846 10.019 9.572.391.084.922.258 1.057.592.121.303.079.778.039 1.085l-.171 1.027c-.053.303-.242 1.186 1.039.647 1.281-.54 6.911-4.069 9.428-6.967 1.739-1.907 2.589-3.843 2.589-5.956zm-15.656 3.018h-2.146a.715.715 0 0 1-.715-.714v-4.608a.715.715 0 0 1 .715-.714h2.146a.714.714 0 1 1 0 1.429h-1.431v.875h1.431a.714.714 0 1 1 0 1.429h-1.431v.875h1.431a.715.715 0 0 1 0 1.428zm3.572 0a.715.715 0 0 1-.715-.714v-4.608a.715.715 0 0 1 1.429 0v4.608a.715.715 0 0 1-.714.714zm4.286 0a.714.714 0 0 1-.505-.209l-2.352-3.136v2.631a.714.714 0 1 1-1.429 0v-4.608a.715.715 0 0 1 1.219-.505l2.352 3.136v-2.631a.715.715 0 0 1 1.429 0v4.608a.714.714 0 0 1-.714.714zm3.571 0h-2.143a.715.715 0 0 1-.714-.714v-4.608a.715.715 0 0 1 .714-.714h2.143a.715.715 0 1 1 0 1.429h-1.429v.875h1.429a.714.714 0 1 1 0 1.429h-1.429v.875h1.429a.715.715 0 0 1 0 1.428z" />
                  </svg>
                  <span>เข้าสู่ระบบด้วย LINE (LIFF 2.0 API)</span>
                </button>

                {/* 2. Google Identity API Button */}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSocialLogin('google')}
                  className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md active:scale-98 transition cursor-pointer disabled:opacity-50 border border-slate-200"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>เข้าสู่ระบบด้วย Google (Google Auth API)</span>
                </button>

                {/* 3. Facebook JS SDK Button */}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSocialLogin('facebook')}
                  className="w-full py-3 px-4 rounded-2xl bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md shadow-blue-900/20 active:scale-98 transition cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>เข้าสู่ระบบด้วย Facebook (Graph API)</span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center my-3">
                <div className="border-t border-slate-800 w-full" />
                <span className="bg-slate-900 px-3 text-[11px] text-slate-500 uppercase tracking-wider shrink-0 font-medium">
                  หรือ ใช้เบอร์โทรศัพท์ (SMS OTP)
                </span>
                <div className="border-t border-slate-800 w-full" />
              </div>

              {/* 4. Phone Form (SMS OTP) */}
              {phoneStep === 'input' ? (
                <form
                  onSubmit={apiConfig.smsOtpEnabled ? handleRequestOtp : handleDirectPhoneSubmit}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-medium">
                      เบอร์โทรศัพท์มือถือ *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="08X-XXX-XXXX"
                        maxLength={10}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white font-mono outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-medium">
                      ชื่อลูกค้า (ระบุเพื่อเรียกชื่อ)
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="เช่น คุณแพรว, น้องฟ้า"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !phoneInput.trim()}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs rounded-xl shadow-md active:scale-98 transition disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {apiConfig.smsOtpEnabled ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>ขอรหัส OTP ทาง SMS</span>
                      </>
                    ) : (
                      <>
                        <Phone className="w-4 h-4" />
                        <span>เข้าสู่ระบบด้วยเบอร์โทรศัพท์</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* Step 2: Enter 6-digit OTP */
                <form onSubmit={handleVerifyOtpAndLogin} className="space-y-3 animate-fade-in">
                  {otpMessage && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] leading-relaxed">
                      {otpMessage}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-slate-300 font-medium">
                        กรอกรหัส OTP 6 หลักที่ได้รับ
                      </label>
                      <span className="text-[11px] text-amber-400 font-mono">
                        {otpTimer > 0 ? `หมดอายุใน ${formatTimer(otpTimer)}` : 'รหัสหมดอายุ'}
                      </span>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 absolute left-3 top-3 text-amber-400" />
                      <input
                        type="text"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="123456"
                        maxLength={6}
                        autoFocus
                        className="w-full bg-slate-950 border border-amber-500/60 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2.5 text-center text-lg tracking-widest font-mono text-amber-300 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneStep('input');
                        setOtpInput('');
                        setErrorMessage('');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs transition"
                    >
                      เปลี่ยนเบอร์
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || otpInput.trim().length < 6}
                      className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition disabled:opacity-40"
                    >
                      ยืนยันรหัส OTP
                    </button>
                  </div>

                  {otpTimer === 0 && (
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      className="w-full text-center text-xs text-amber-400 hover:underline pt-1"
                    >
                      ขอรหัส OTP ใหม่อีกครั้ง
                    </button>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}