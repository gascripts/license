import React, { useEffect, useState } from 'react';
import { MasterLoginGate } from './components/MasterLoginGate';
import { ModernLicensDashboard } from './components/ModernLicensDashboard';
import { getOwnerSession, onOwnerAuthStateChange, signOutOwner } from './services/ownerAuthService';

export default function AppLicense() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;

    getOwnerSession()
      .then((current) => {
        if (alive) setSession(current);
      })
      .finally(() => {
        if (alive) setChecking(false);
      });

    const subscription = onOwnerAuthStateChange((nextSession) => {
      if (alive) {
        setSession(nextSession);
        setChecking(false);
      }
    });

    return () => {
      alive = false;
      subscription?.unsubscribe?.();
    };
  }, []);

  const handleLogout = async () => {
    await signOutOwner();
    setSession(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm font-['Prompt',sans-serif]">
        กำลังตรวจสอบสิทธิ์เจ้าของ...
      </div>
    );
  }

  if (!session) {
    return <MasterLoginGate onAuthenticated={setSession} />;
  }

  return <ModernLicensDashboard session={session} onLogout={handleLogout} />;
}
