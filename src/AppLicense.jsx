import React, { useState } from 'react';
import MasterAdminLoginGate from './components/MasterAdminLoginGate';
import { ModernLicensDashboard } from './components/ModernLicensDashboard';
import HrPayLicenseManager from './components/HrPayLicenseManager';

export default function AppLicense() {
  const [hrPayModalOpen, setHrPayModalOpen] = useState(false);

  return (
    <MasterAdminLoginGate>
      {({ session, onLogout }) => (
        <div className="relative">
          <ModernLicensDashboard session={session} onLogout={onLogout} />

          {/* Floating Quick-Access Button สำหรับจัดการคีย์ระบบ HRPay */}
          <button
            type="button"
            onClick={() => setHrPayModalOpen(true)}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xl border border-indigo-400/30 transition cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            จัดการคีย์ HRPay (SaaS)
          </button>

          <HrPayLicenseManager
            isOpen={hrPayModalOpen}
            onClose={() => setHrPayModalOpen(false)}
          />
        </div>
      )}
    </MasterAdminLoginGate>
  );
}
