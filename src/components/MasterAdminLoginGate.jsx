import React, { useEffect } from 'react';

// SECURITY: The old client-side master login (default admin / hard-coded password,
// credentials + session in localStorage, fake "monthly reset" e-mail) was removed.
// Owner/master administration lives only in LicensApp, protected by Supabase Auth + RLS.
export const LICENSAPP_URL = 'https://licensapp.web.app/';

export default function MasterAdminLoginGate() {
  useEffect(() => {
    // Clean up legacy insecure keys left on this device.
    try {
      [
        'iampos_master_admin_auth_v1',
        'iampos_master_admin_logged_in',
        'iampos_master_admin_lockout_v2',
        'iampos_master_admin_email_logs'
      ].forEach((k) => localStorage.removeItem(k));
    } catch {}
    const t = setTimeout(() => window.location.replace(LICENSAPP_URL), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-['Prompt',sans-serif]">
      <div className="max-w-md text-center space-y-3">
        <h1 className="text-lg font-bold text-white">ย้ายไปที่ LicensApp แล้ว</h1>
        <p className="text-sm text-slate-400">
          การจัดการระบบหลักทำได้เฉพาะเจ้าของระบบผ่าน LicensApp (ยืนยันตัวตนด้วย Supabase Auth)
        </p>
        <a href={LICENSAPP_URL} className="inline-block px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold">
          ไปที่ LicensApp
        </a>
      </div>
    </div>
  );
}
