import { useState, useEffect } from 'react';

// Global holder for beforeinstallprompt event
let globalDeferredPrompt = null;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e;
    window.dispatchEvent(new CustomEvent('pwa-installable-ready'));
  });

  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    window.dispatchEvent(new CustomEvent('pwa-installed-success'));
  });
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(globalDeferredPrompt);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.includes('android-app://')
    );
  });

  const [platform, setPlatform] = useState(() => {
    if (typeof window === 'undefined') return 'other';
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/android/.test(ua)) return 'android';
    if (/windows/.test(ua)) return 'windows';
    if (/macintosh|mac os x/.test(ua)) return 'mac';
    return 'other';
  });

  useEffect(() => {
    const handleReady = () => setDeferredPrompt(globalDeferredPrompt);
    const handleSuccess = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('pwa-installable-ready', handleReady);
    window.addEventListener('pwa-installed-success', handleSuccess);

    // Re-check standalone media query
    const matchMedia = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = (e) => setIsInstalled(e.matches);
    matchMedia.addEventListener('change', handleMediaChange);

    return () => {
      window.removeEventListener('pwa-installable-ready', handleReady);
      window.removeEventListener('pwa-installed-success', handleSuccess);
      matchMedia.removeEventListener('change', handleMediaChange);
    };
  }, []);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsInstalled(true);
      }
      globalDeferredPrompt = null;
      setDeferredPrompt(null);
      return { success: true, native: true };
    }
    // No native prompt -> trigger instructions modal
    return { success: false, native: false };
  };

  return {
    deferredPrompt,
    isInstallable: Boolean(deferredPrompt) || platform === 'ios',
    isInstalled,
    platform,
    triggerInstall
  };
}
