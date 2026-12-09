import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

// 1. Firebase Configuration สำหรับหน้าร้าน POS & จอลูกค้า (iampos.web.app)
export const firebaseConfigShop = {
  apiKey: "AIzaSyByoUrrtZX73vBLCm5igXcsMCz-fu1atWs",
  authDomain: "iampos.firebaseapp.com",
  projectId: "iampos",
  storageBucket: "iampos.firebasestorage.app",
  messagingSenderId: "1071455706763",
  appId: "1:1071455706763:web:5d83491a3c08059068be8e",
  measurementId: "G-PMM8JKCP2H"
};

// 2. Firebase Configuration สำหรับระบบเจ้าของขายต่อ / License Hub (licensapp.web.app)
export const firebaseConfigLicense = {
  apiKey: "AIzaSyCf_xvQyfmjdThX506TMMyLwVKNWuOSYkU",
  authDomain: "licensapp.firebaseapp.com",
  projectId: "licensapp",
  storageBucket: "licensapp.firebasestorage.app",
  messagingSenderId: "793752987077",
  appId: "1:793752987077:web:e4731825784ebc14ac97ac",
  measurementId: "G-TP3GE1Q4L5"
};

// ตรวจสอบว่ากำลังเปิดใช้งานอยู่บนโดเมน License (licensapp) หรือไม่
export const isLicenseDomain = () => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host.includes('licensapp') || host.includes('resale');
};

// เลือก Config ที่เหมาะสมตาม Domain ปัจจุบันอัตโนมัติ
export const activeFirebaseConfig = isLicenseDomain()
  ? firebaseConfigLicense
  : firebaseConfigShop;

// Initialize Firebase App
const appName = isLicenseDomain() ? 'licensapp' : 'iampos';
export const firebaseApp = getApps().length === 0
  ? initializeApp(activeFirebaseConfig, appName)
  : getApp(appName);

// Initialize Firebase Analytics อย่างปลอดภัย (เฉพาะบน Browser Client)
export let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(firebaseApp);
    }
  }).catch(() => {});
}
