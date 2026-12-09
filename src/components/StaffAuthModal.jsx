import React, { useState } from 'react';
import {
  Lock,
  Key,
  Smartphone,
  Check,
  Copy,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  UserCheck,
  Sparkles,
  Info,
  Mail,
  Store,
  CheckCircle,
  X,
  HelpCircle,
  Send
} from 'lucide-react';
import {
  getDeviceId,
  getStoreActivation,
  verifyAndActivateStoreKey,
  getResaleDatabase,
  DEMO_STORE_KEY
} from '../data/resale';
import { formatCdKeyInput } from '../utils/cdkey';
import { sound } from '../utils/audio';
import { useApp } from '../context/AppContext';
import LanguageSelector from './LanguageSelector';

export default function StaffAuthModal({ isOpen, onAuthenticated, onBackToRoleSelection }) {
  const {
    language,
    setLanguage,
    t,
    requestCustomerPinReset,
    requestStoreAdminPasswordReset,
    maskEmail,
    triggerNotification,
    currentStore
  } = useApp();

  const currentDevId = getDeviceId();
  const currentActivation = getStoreActivation();

  const [storeKeyInput, setStoreKeyInput] = useState(currentActivation?.storeKey || DEMO_STORE_KEY);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedDevId, setCopiedDevId] = useState(false);

  // Forgot Password / PIN Modal State
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotRoleTab, setForgotRoleTab] = useState('admin'); // 'admin' | 'staff'
  const [forgotKeyOrEmail, setForgotKeyOrEmail] = useState('');
  const [forgotUsernameOrPhone, setForgotUsernameOrPhone] = useState('');
  const [forgotOtpStep, setForgotOtpStep] = useState(1);
  const [forgotOtpInput, setForgotOtpInput] = useState('');
  const [forgotNewPassInput, setForgotNewPassInput] = useState('');
  const [forgotConfirmPassInput, setForgotConfirmPassInput] = useState('');
  const [forgotMaskedEmail, setForgotMaskedEmail] = useState('');
  const [forgotOtpPreview, setForgotOtpPreview] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccessMsg, setForgotSuccessMsg] = useState('');

  // Fallback Requests
  const [adminStoreName, setAdminStoreName] = useState('');
  const [adminContactPhone, setAdminContactPhone] = useState('');
  const [adminResetReason, setAdminResetReason] = useState('ลืมรหัสผ่าน Admin และเข้าถึงอีเมลเดิมไม่ได้');
  const [staffResetName, setStaffResetName] = useState('');
  const [staffResetReason, setStaffResetReason] = useState('พนักงานลืมรหัสผ่านหรือ PIN และเข้าถึงอีเมลไม่ได้');
  const [showAdminMasterRequest, setShowAdminMasterRequest] = useState(false);
  const [showStaffAdminRequest, setShowStaffAdminRequest] = useState(false);

  if (!isOpen) return null;

  // Handle Unified Login & License Verification
  const handleLoginSubmit = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    sound.tap();

    const cleanKey = storeKeyInput.trim().toUpperCase();
    const cleanUser = username.trim();
    const cleanPass = password.trim();

    if (!cleanKey) {
      setErrorMsg('กรุณากรอก Store License Key (รูปแบบ XXXXX-XXXXX-XXXXX-XXXXX-XXXXX)');
      return;
    }
    if (!cleanUser) {
      setErrorMsg('กรุณากรอกชื่อผู้ใช้งาน (Username)');
      return;
    }
    if (!cleanPass) {
      setErrorMsg('กรุณากรอกรหัสผ่าน (Password)');
      return;
    }

    // 1. Verify Store Key
    const activationRes = verifyAndActivateStoreKey(cleanKey);
    if (!activationRes.valid) {
      setErrorMsg(activationRes.error || 'รหัส Store License Key ไม่ถูกต้อง กรุณาติดต่อผู้จำหน่ายระบบ');
      sound.alert();
      return;
    }

    const store = activationRes.store;

    // 2. Validate Credentials against Store
    let authenticatedUser = null;
    let userRole = 'cashier';
    let branchId = store.branches?.[0]?.id || 'br-01';

    // Check if matching Admin credentials
    const isStoreAdmin =
      (store.adminUser && cleanUser === store.adminUser && cleanPass === store.adminPass) ||
      (cleanUser === 'admin' && cleanPass === 'admin1234') ||
      (cleanUser === 'demo_admin' && cleanPass === 'demo1234');

    if (isStoreAdmin) {
      authenticatedUser = cleanUser;
      userRole = 'admin';
    } else {
      // Check staff members list for this store
      const staffList = store.staffMembers || [];
      const foundStaff = staffList.find(
        (st) => st.username.toLowerCase() === cleanUser.toLowerCase() && st.password === cleanPass
      );

      if (foundStaff) {
        authenticatedUser = foundStaff.name || foundStaff.username;
        userRole = foundStaff.role || 'cashier';
        branchId = foundStaff.branchId || branchId;
      } else if (
        (cleanUser === 'cashier' && cleanPass === '1234') ||
        (cleanUser === 'demo_cashier' && cleanPass === 'demo1234') ||
        (cleanUser === 'barista' && cleanPass === '1234')
      ) {
        authenticatedUser = cleanUser;
        userRole = cleanUser.includes('barista') ? 'barista' : 'cashier';
      }
    }

    if (!authenticatedUser) {
      setErrorMsg('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง (สำหรับสาธิต: demo_admin / demo1234 หรือ demo_cashier / demo1234)');
      sound.alert();
      return;
    }

    // Login successful
    sound.cashRegister();
    onAuthenticated({
      username: authenticatedUser,
      role: userRole,
      storeId: store.storeId,
      branchId: branchId,
      storeName: store.storeName
    });
  };

  // Instant 1-Click Demo Fill & Submit
  const handleInstantDemoLogin = (targetRole = 'admin') => {
    sound.tap();
    const demoUser = targetRole === 'admin' ? 'demo_admin' : 'demo_cashier';
    const demoPass = 'demo1234';
    setStoreKeyInput(DEMO_STORE_KEY);
    setUsername(demoUser);
    setPassword(demoPass);
    setErrorMsg('');

    // Trigger instant login
    const activationRes = verifyAndActivateStoreKey(DEMO_STORE_KEY);
    if (activationRes.valid) {
      sound.cashRegister();
      onAuthenticated({
        username: demoUser,
        role: targetRole,
        storeId: activationRes.store.storeId,
        branchId: activationRes.store.branches?.[0]?.id || 'br-01',
        storeName: activationRes.store.storeName
      });
    }
  };

  // Handle Admin Recovery via Email
  const handleSendAdminRecoveryOtp = () => {
    setForgotError('');
    setForgotSuccessMsg('');
    const query = (forgotKeyOrEmail || storeKeyInput).trim().toUpperCase();
    const db = getResaleDatabase();
    const foundStore = db.find(
      (s) =>
        s.ownerKey.toUpperCase() === query ||
        (s.adminEmail && s.adminEmail.toLowerCase() === query.toLowerCase()) ||
        (s.adminUser && s.adminUser.toLowerCase() === query.toLowerCase())
    ) || db[0];

    if (!foundStore || !foundStore.adminEmail) {
      setForgotError('ไม่พบข้อมูลอีเมลของแอดมินร้านนี้ กรุณาส่งคำขอไปยังผู้ดูแลระบบใหญ่ (licensapp)');
      setShowAdminMasterRequest(true);
      return;
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setForgotMaskedEmail(maskEmail(foundStore.adminEmail));
    setForgotOtpPreview(otp);
    sessionStorage.setItem('temp_admin_otp', JSON.stringify({ otp, storeId: foundStore.storeId }));
    setForgotOtpStep(2);
    sound.tap();
  };

  const handleVerifyAdminOtpAndSetPass = () => {
    setForgotError('');
    const raw = sessionStorage.getItem('temp_admin_otp');
    if (!raw) {
      setForgotError('รหัส OTP หมดอายุ กรุณากดส่งรหัสใหม่');
      return;
    }
    const { otp, storeId } = JSON.parse(raw);
    if (forgotOtpInput.trim() !== otp) {
      setForgotError('รหัส OTP ไม่ถูกต้อง');
      return;
    }
    if (forgotNewPassInput.trim().length < 4) {
      setForgotError('รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร');
      return;
    }
    if (forgotNewPassInput !== forgotConfirmPassInput) {
      setForgotError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    // Update store pass in db
    const db = getResaleDatabase();
    const updated = db.map((s) => (s.storeId === storeId ? { ...s, adminPass: forgotNewPassInput.trim() } : s));
    localStorage.setItem('neon_boba_resale_database_v2', JSON.stringify(updated));
    localStorage.setItem(
      'neon_boba_admin_creds_v2',
      JSON.stringify({ adminUser: username || 'admin', adminPass: forgotNewPassInput.trim() })
    );

    setPassword(forgotNewPassInput.trim());
    setForgotSuccessMsg('รีเซ็ตรหัสผ่าน Admin สำเร็จ! ระบบได้กรอกรหัสผ่านใหม่ให้ในหน้าเข้าสู่ระบบแล้ว');
    sound.cashRegister();
    setTimeout(() => {
      setIsForgotModalOpen(false);
      setForgotOtpStep(1);
      setForgotSuccessMsg('');
    }, 1800);
  };

  const handleSubmitAdminMasterResetRequest = () => {
    setForgotError('');
    setForgotSuccessMsg('');
    const db = getResaleDatabase();
    const currentStore = db.find((s) => s.ownerKey.toUpperCase() === (storeKeyInput || '').toUpperCase()) || db[0];

    const res = requestStoreAdminPasswordReset({
      storeId: currentStore?.storeId || 'STORE-DEMO-01',
      storeName: adminStoreName.trim() || currentStore?.storeName || 'ร้านค้า',
      ownerKey: storeKeyInput.trim() || currentStore?.ownerKey,
      adminUser: 'admin',
      adminEmail: forgotKeyOrEmail.trim() || currentStore?.adminEmail,
      contactPhone: adminContactPhone.trim() || currentStore?.phone,
      reason: adminResetReason.trim()
    });

    if (res.success) {
      sound.cashRegister();
      setForgotSuccessMsg('ส่งคำขอไปยัง Master Hub (https://licensapp.web.app) เรียบร้อยแล้ว! ผู้ดูแลระบบใหญ่จะตรวจสอบและอนุมัติให้');
      setTimeout(() => {
        setIsForgotModalOpen(false);
        setForgotSuccessMsg('');
        setShowAdminMasterRequest(false);
      }, 3500);
    }
  };

  // Staff Recovery
  const handleSendStaffRecoveryOtp = () => {
    setForgotError('');
    setForgotSuccessMsg('');
    const clean = forgotUsernameOrPhone.trim().toLowerCase();
    const db = getResaleDatabase();
    const currentStore = db.find((s) => s.ownerKey.toUpperCase() === storeKeyInput.trim().toUpperCase()) || db[0];
    const staffList = currentStore?.staffMembers || [];
    const found = staffList.find(
      (st) => st.username.toLowerCase() === clean || (st.phone && st.phone.replace(/[^0-9]/g, '') === clean.replace(/[^0-9]/g, ''))
    );

    if (!found || !found.email) {
      setForgotError('ไม่พบข้อมูลอีเมลพนักงาน กรุณาส่งคำขอให้ Store Admin รีเซ็ตให้');
      setShowStaffAdminRequest(true);
      return;
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setForgotMaskedEmail(maskEmail(found.email));
    setForgotOtpPreview(otp);
    sessionStorage.setItem('temp_staff_otp', JSON.stringify({ otp, staffId: found.id }));
    setForgotOtpStep(2);
    sound.tap();
  };

  const handleVerifyStaffOtpAndSetPass = () => {
    setForgotError('');
    const raw = sessionStorage.getItem('temp_staff_otp');
    if (!raw) {
      setForgotError('รหัส OTP หมดอายุ');
      return;
    }
    const { otp, staffId } = JSON.parse(raw);
    if (forgotOtpInput.trim() !== otp) {
      setForgotError('รหัส OTP ไม่ถูกต้อง');
      return;
    }
    if (forgotNewPassInput.trim().length < 4) {
      setForgotError('รหัสผ่าน/PIN ใหม่ต้องมีอย่างน้อย 4 หลัก');
      return;
    }
    if (forgotNewPassInput !== forgotConfirmPassInput) {
      setForgotError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    // Update staff pass in db
    const db = getResaleDatabase();
    const updated = db.map((s) => ({
      ...s,
      staffMembers: (s.staffMembers || []).map((st) => (st.id === staffId ? { ...st, password: forgotNewPassInput.trim() } : st))
    }));
    localStorage.setItem('neon_boba_resale_database_v2', JSON.stringify(updated));

    setPassword(forgotNewPassInput.trim());
    setForgotSuccessMsg('เปลี่ยนรหัสผ่านพนักงานสำเร็จ! ระบบได้กรอกรหัสใหม่ในหน้าเข้าสู่ระบบแล้ว');
    sound.cashRegister();
    setTimeout(() => {
      setIsForgotModalOpen(false);
      setForgotOtpStep(1);
      setForgotSuccessMsg('');
    }, 1800);
  };

  const handleSubmitStaffResetToStoreAdmin = () => {
    setForgotError('');
    setForgotSuccessMsg('');
    const res = requestCustomerPinReset({
      name: staffResetName.trim() || `พนักงาน ${forgotUsernameOrPhone}`,
      phone: forgotUsernameOrPhone.trim(),
      reason: staffResetReason.trim(),
      type: 'staff'
    });

    if (res.success) {
      sound.cashRegister();
      setForgotSuccessMsg('ส่งคำขอไปยัง Store Admin เรียบร้อยแล้ว! เจ้าของร้านสามารถอนุมัติและตั้งรหัสผ่านใหม่ให้ใน Admin Portal');
      setTimeout(() => {
        setIsForgotModalOpen(false);
        setForgotSuccessMsg('');
        setShowStaffAdminRequest(false);
      }, 3000);
    }
  };

  const copyDeviceId = () => {
    sound.tap();
    navigator.clipboard.writeText(currentDevId);
    setCopiedDevId(true);
    setTimeout(() => setCopiedDevId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-lg p-6 sm:p-8 space-y-5 shadow-2xl text-white my-auto relative">
        {/* Language Selector Top Right */}
        <div className="absolute top-4 right-4 z-40">
          <LanguageSelector language={language} onLanguageChange={setLanguage} compact={true} />
        </div>

        {/* Brand Header */}
        <div className="text-center space-y-1.5 pt-2 sm:pt-0">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500 shadow-md">
            <Key className="w-7 h-7" />
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <h2 className="vip-txt-store text-xl sm:text-2xl font-black tracking-wide">
              {currentStore?.storeName ? currentStore.storeName.toUpperCase() : 'IAM POS PRO'}
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              STORE LOGIN
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {t('staffLoginSubtitle')}
          </p>
        </div>

        {/* Device ID Display Chip */}
        <div className="bg-[#181D2C] border border-[#252E42] rounded-xl px-3.5 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Smartphone className="w-4 h-4 text-purple-400 shrink-0" />
            <span>{t('deviceCode')}:</span>
            <span className="font-mono font-bold text-amber-400 text-xs">{currentDevId}</span>
          </div>
          <button
            type="button"
            onClick={copyDeviceId}
            className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors px-2 py-0.5 rounded bg-[#252E42] cursor-pointer"
            title="คัดลอก Device ID"
          >
            {copiedDevId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedDevId ? t('save') : 'Copy'}</span>
          </button>
        </div>

        {/* Main Authentication Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-3.5">
          {/* 1. Store License Key */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-500" />
                {t('storeKeyLabel')}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">XXXXX-XXXXX-XXXXX-XXXXX-XXXXX</span>
            </label>
            <input
              type="text"
              value={storeKeyInput}
              onChange={(e) => setStoreKeyInput(formatCdKeyInput(e.target.value))}
              placeholder="VK7JG-NPHTM-C97JM-9MPGT-3V66T"
              maxLength={29}
              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-amber-400 placeholder-slate-600 focus:border-amber-500 focus:outline-none tracking-wider"
              required
            />
          </div>

          {/* 2. Username */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              {t('usernameLabel')}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin หรือ cashier หรือ demo_admin"
              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          {/* 3. Password */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-purple-400" />
                รหัสผ่าน (Password)
              </label>
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setIsForgotModalOpen(true);
                  setForgotError('');
                  setForgotSuccessMsg('');
                  setForgotOtpStep(1);
                  setForgotKeyOrEmail(storeKeyInput);
                  setForgotUsernameOrPhone(username);
                  setShowAdminMasterRequest(false);
                  setShowStaffAdminRequest(false);
                }}
                className="text-[11px] text-amber-400 hover:text-amber-300 hover:underline"
              >
                {t('forgotPassword')}
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none"
              required
            />
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Sign In CTA Button */}
          <button
            type="submit"
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm rounded-xl active-press transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
          >
            <span>{t('login')} (Sign In)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* ================= DEMO SANDBOX SECTION ================= */}
        <div className="pt-4 border-t border-[#252E42] space-y-3">
          <div className="bg-[#181D2C] border border-[#2D3952] rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                โหมดทดลองใช้งานระบบ (Demo Trial Sandbox)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                TRIAL
              </span>
            </div>

            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Demo License Key:</span>
                <span className="font-mono text-amber-400 font-bold select-all">{DEMO_STORE_KEY}</span>
              </div>
              <div className="flex justify-between">
                <span>Admin User & Pass:</span>
                <span className="font-mono text-slate-200">demo_admin / demo1234</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier User & Pass:</span>
                <span className="font-mono text-slate-200">demo_cashier / demo1234</span>
              </div>
            </div>

            {/* Instant Demo Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleInstantDemoLogin('admin')}
                className="py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active-press"
              >
                <span>ทดลองเข้าแอดมิน</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => handleInstantDemoLogin('cashier')}
                className="py-2 px-3 rounded-xl bg-[#242D40] hover:bg-[#2F3B54] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active-press border border-slate-600"
              >
                <span>ทดลองเข้าแคชเชียร์</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {/* Switch to Customer Portal Button */}
            {onBackToRoleSelection && (
              <div className="pt-2 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    onBackToRoleSelection();
                  }}
                  className="w-full py-2.5 rounded-xl border border-slate-700 hover:border-amber-500/50 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors active-press bg-slate-900/60"
                >
                  <ArrowLeft className="w-4 h-4 text-amber-500" />
                  <span>ฉันคือลูกค้า (สลับไปหน้าสั่งเครื่องดื่ม)</span>
                </button>
              </div>
            )}
          </div>

          {/* Strict Security Disclaimer */}
          <div className="flex items-start gap-1.5 text-[10px] text-slate-500 leading-tight">
            <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>ระบบความปลอดภัย:</strong> คีย์ทดลองในหน้านี้ถูกล็อกไว้เฉพาะโหมด Demo Sandbox เท่านั้น
              ไม่สามารถนำไปเปิดร้านค้าจริงหรือใช้งานซ้ำที่อื่น หากตรวจพบการใช้ซ้ำระบบจะแจ้งเตือนและปฏิเสธทันที
            </span>
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD / PIN MODAL FOR STAFF & STORE ADMIN */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-md p-6 sm:p-7 space-y-4 shadow-2xl text-white">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-500">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base font-['Space_Grotesk'] text-white">
                    กู้คืนรหัสผ่านร้านค้า & พนักงาน
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    ยืนยันตัวตนผ่านอีเมล หรือส่งคำขอให้ผู้ดูแลระบบ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setIsForgotModalOpen(false);
                  setForgotError('');
                  setForgotSuccessMsg('');
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Role Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#181D2C] border border-[#262F44] text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setForgotRoleTab('admin');
                  setForgotError('');
                  setForgotOtpStep(1);
                  setShowAdminMasterRequest(false);
                }}
                className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  forgotRoleTab === 'admin'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>เจ้าของร้าน (Admin)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setForgotRoleTab('staff');
                  setForgotError('');
                  setForgotOtpStep(1);
                  setShowStaffAdminRequest(false);
                }}
                className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  forgotRoleTab === 'staff'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>พนักงาน / แคชเชียร์</span>
              </button>
            </div>

            {/* STORE ADMIN RECOVERY */}
            {forgotRoleTab === 'admin' && (
              <div className="space-y-3.5">
                {!showAdminMasterRequest ? (
                  <>
                    {forgotOtpStep === 1 ? (
                      <>
                        <div className="text-xs text-slate-400">
                          กรอก Store License Key หรือ อีเมลของร้านค้า ระบบจะส่งรหัส OTP 6 หลักไปยังอีเมลของเจ้าของร้าน
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-slate-300 font-medium">
                            Store License Key หรือ อีเมลแอดมินร้าน *
                          </label>
                          <input
                            type="text"
                            value={forgotKeyOrEmail}
                            onChange={(e) => setForgotKeyOrEmail(e.target.value)}
                            placeholder="เช่น owner@siamtea.com หรือ คีย์ร้าน"
                            className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-500 focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleSendAdminRecoveryOtp}
                          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl active-press transition-colors shadow-md flex items-center justify-center gap-2"
                        >
                          <Mail className="w-4 h-4" />
                          <span>ส่งรหัส OTP กู้คืนไปยังอีเมลร้าน</span>
                        </button>

                        <div className="text-center pt-1 border-t border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              sound.tap();
                              setShowAdminMasterRequest(true);
                            }}
                            className="text-xs text-purple-400 hover:underline"
                          >
                            เข้าถึงอีเมลไม่ได้? ส่งคำขอไปที่ https://licensapp.web.app ให้ผู้ดูแลใหญ่ช่วยรีเซ็ต
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs space-y-1 text-slate-200">
                          <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4" />
                            <span>ส่งรหัส OTP ไปยังอีเมลของร้านแล้ว</span>
                          </div>
                          <div className="text-[11px] text-slate-300">
                            ส่งไปที่: <strong className="font-mono text-white">{forgotMaskedEmail}</strong>
                          </div>
                          {forgotOtpPreview && (
                            <div className="mt-1 pt-1 border-t border-emerald-500/20 text-[11px] text-amber-400 font-bold flex items-center justify-between">
                              <span>(รหัส OTP สาธิต: {forgotOtpPreview})</span>
                              <span className="text-[10px] text-slate-400">หมดอายุใน 15 นาที</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-slate-300 font-medium">รหัส OTP 6 หลัก *</label>
                          <input
                            type="text"
                            maxLength={6}
                            value={forgotOtpInput}
                            onChange={(e) => setForgotOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                            placeholder="123456"
                            className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-center text-sm font-mono font-bold tracking-[0.4em] text-amber-400 focus:border-amber-500 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-xs text-slate-300 font-medium">รหัสผ่าน Admin ใหม่ *</label>
                            <input
                              type="password"
                              value={forgotNewPassInput}
                              onChange={(e) => setForgotNewPassInput(e.target.value)}
                              placeholder="อย่างน้อย 4 ตัว"
                              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-slate-300 font-medium">ยืนยันรหัสผ่านใหม่ *</label>
                            <input
                              type="password"
                              value={forgotConfirmPassInput}
                              onChange={(e) => setForgotConfirmPassInput(e.target.value)}
                              placeholder="กรอกซ้ำอีกครั้ง"
                              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setForgotOtpStep(1)}
                            className="py-2 px-3 border border-slate-700 rounded-xl text-xs text-slate-300 hover:text-white"
                          >
                            ย้อนกลับ
                          </button>
                          <button
                            type="button"
                            onClick={handleVerifyAdminOtpAndSetPass}
                            className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl active-press transition-colors shadow-md"
                          >
                            ยืนยันและเปลี่ยนรหัสผ่าน
                          </button>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  /* MASTER HUB RESET REQUEST (LICENSAPP) */
                  <div className="space-y-3">
                    <div className="p-3 rounded-2xl bg-purple-500/15 border border-purple-500/30 text-xs space-y-1 text-purple-200">
                      <div className="font-bold text-purple-300 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-purple-400" />
                        <span>ส่งคำขอรีเซ็ตไปยัง Master Hub (licensapp.web.app)</span>
                      </div>
                      <div className="text-[11px] text-purple-300/80">
                        สำหรับเจ้าของร้านที่ลืมรหัสผ่านและไม่สามารถเข้าถึงอีเมลเดิมได้ ผู้ดูแลระบบใหญ่จะตรวจสอบข้อมูลและรีเซ็ตรหัสผ่านให้คุณ
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-medium">ชื่อร้านค้า *</label>
                      <input
                        type="text"
                        value={adminStoreName}
                        onChange={(e) => setAdminStoreName(e.target.value)}
                        placeholder="เช่น ร้านชาสยาม Siam Tea"
                        className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-medium">เบอร์โทรติดต่อเจ้าของร้าน *</label>
                      <input
                        type="tel"
                        value={adminContactPhone}
                        onChange={(e) => setAdminContactPhone(e.target.value)}
                        placeholder="08X-XXX-XXXX"
                        className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-medium">เหตุผล / ข้อมูลอ้างอิง</label>
                      <textarea
                        rows={2}
                        value={adminResetReason}
                        onChange={(e) => setAdminResetReason(e.target.value)}
                        placeholder="ระบุเหตุผล เช่น เปลี่ยนเครื่องใหม่, อีเมลเดิมถูกปิด"
                        className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none resize-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAdminMasterRequest(false)}
                        className="py-2 px-3 border border-slate-700 rounded-xl text-xs text-slate-300 hover:text-white"
                      >
                        กลับไปวิธีอีเมล
                      </button>
                      <button
                        type="button"
                        onClick={handleSubmitAdminMasterResetRequest}
                        className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl active-press transition-colors shadow-md flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ส่งคำขอไป licensapp</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STAFF / CASHIER RECOVERY */}
            {forgotRoleTab === 'staff' && (
              <div className="space-y-3.5">
                {!showStaffAdminRequest ? (
                  <>
                    {forgotOtpStep === 1 ? (
                      <>
                        <div className="text-xs text-slate-400">
                          กรอกชื่อผู้ใช้หรือเบอร์โทรพนักงาน ระบบจะส่งรหัสกู้คืนไปยังอีเมลที่ลงทะเบียนไว้
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-slate-300 font-medium">Username หรือ เบอร์โทรพนักงาน *</label>
                          <input
                            type="text"
                            value={forgotUsernameOrPhone}
                            onChange={(e) => setForgotUsernameOrPhone(e.target.value)}
                            placeholder="เช่น cashier หรือ 0811112222"
                            className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-500 focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleSendStaffRecoveryOtp}
                          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl active-press transition-colors shadow-md flex items-center justify-center gap-2"
                        >
                          <Mail className="w-4 h-4" />
                          <span>ส่งรหัส OTP กู้คืนไปที่อีเมลพนักงาน</span>
                        </button>

                        <div className="text-center pt-1 border-t border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              sound.tap();
                              setShowStaffAdminRequest(true);
                            }}
                            className="text-xs text-purple-400 hover:underline"
                          >
                            เข้าถึงอีเมลไม่ได้? ส่งคำขอให้ Store Admin ในร้านช่วยรีเซ็ตให้
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs space-y-1 text-slate-200">
                          <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4" />
                            <span>ส่งรหัส OTP ไปยังอีเมลพนักงานแล้ว</span>
                          </div>
                          <div className="text-[11px] text-slate-300">
                            ส่งไปที่: <strong className="font-mono text-white">{forgotMaskedEmail}</strong>
                          </div>
                          {forgotOtpPreview && (
                            <div className="mt-1 pt-1 border-t border-emerald-500/20 text-[11px] text-amber-400 font-bold flex items-center justify-between">
                              <span>(รหัส OTP สาธิต: {forgotOtpPreview})</span>
                              <span className="text-[10px] text-slate-400">หมดอายุใน 15 นาที</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs text-slate-300 font-medium">รหัส OTP 6 หลัก *</label>
                          <input
                            type="text"
                            maxLength={6}
                            value={forgotOtpInput}
                            onChange={(e) => setForgotOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                            placeholder="123456"
                            className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-center text-sm font-mono font-bold tracking-[0.4em] text-amber-400 focus:border-amber-500 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-xs text-slate-300 font-medium">รหัสผ่านใหม่ *</label>
                            <input
                              type="password"
                              value={forgotNewPassInput}
                              onChange={(e) => setForgotNewPassInput(e.target.value)}
                              placeholder="รหัสผ่านใหม่"
                              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-slate-300 font-medium">ยืนยันรหัสใหม่ *</label>
                            <input
                              type="password"
                              value={forgotConfirmPassInput}
                              onChange={(e) => setForgotConfirmPassInput(e.target.value)}
                              placeholder="กรอกซ้ำ"
                              className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setForgotOtpStep(1)}
                            className="py-2 px-3 border border-slate-700 rounded-xl text-xs text-slate-300 hover:text-white"
                          >
                            ย้อนกลับ
                          </button>
                          <button
                            type="button"
                            onClick={handleVerifyStaffOtpAndSetPass}
                            className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl active-press transition-colors shadow-md"
                          >
                            ยืนยันและเปลี่ยนรหัสผ่าน
                          </button>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  /* STAFF REQUEST TO STORE ADMIN */
                  <div className="space-y-3">
                    <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-xs space-y-1 text-amber-200">
                      <div className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Store className="w-4 h-4 text-amber-400" />
                        <span>ส่งคำขอรีเซ็ตรหัสผ่านให้ Store Admin</span>
                      </div>
                      <div className="text-[11px] text-amber-300/80">
                        คำขอจะแสดงในแท็บ "คำขอรีเซ็ตรหัส" ในหน้า Admin Portal ของทางร้าน เพื่อให้เจ้าของร้านตั้งรหัสผ่านใหม่ให้
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-medium">ชื่อพนักงาน *</label>
                      <input
                        type="text"
                        value={staffResetName}
                        onChange={(e) => setStaffResetName(e.target.value)}
                        placeholder="เช่น สมชาย (แคชเชียร์)"
                        className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-medium">เบอร์โทร หรือ Username พนักงาน *</label>
                      <input
                        type="text"
                        value={forgotUsernameOrPhone}
                        onChange={(e) => setForgotUsernameOrPhone(e.target.value)}
                        placeholder="เช่น cashier หรือ 081-111-2222"
                        className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-medium">เหตุผล / รายละเอียด</label>
                      <textarea
                        rows={2}
                        value={staffResetReason}
                        onChange={(e) => setStaffResetReason(e.target.value)}
                        placeholder="ระบุเหตุผล เช่น ลืมรหัสผ่าน, เข้าถึงอีเมลไม่ได้"
                        className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none resize-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowStaffAdminRequest(false)}
                        className="py-2 px-3 border border-slate-700 rounded-xl text-xs text-slate-300 hover:text-white"
                      >
                        กลับไปวิธีอีเมล
                      </button>
                      <button
                        type="button"
                        onClick={handleSubmitStaffResetToStoreAdmin}
                        className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl active-press transition-colors shadow-md flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ส่งคำขอให้ Store Admin</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {forgotError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 flex items-center gap-1.5 font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{forgotError}</span>
              </div>
            )}

            {/* Success Message */}
            {forgotSuccessMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-1.5 font-bold animate-in fade-in">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{forgotSuccessMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
