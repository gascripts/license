import { fetchStoresFromMaster, supabaseMaster } from '../services/supabaseMaster.js';
// Reseller & Owner Store Licensing Engine (Multi-Tenant & Isolated View)
import { generateWindowsCdKey } from '../utils/cdkey.js';

export const DEVICE_STORAGE_KEY = 'neon_boba_device_id_v2';
export const STORE_ACTIVATION_STORAGE_KEY = 'neon_boba_store_activation_v2';
export const RESALE_DATABASE_STORAGE_KEY = 'neon_boba_resale_database_v2';
export const CUSTOMER_STORE_SELECTION_KEY = 'iampos_customer_store_id_v2';

// Standard Sandbox Demo Keys (Isolated per platform, locked strictly to simulation)
export const DEMO_STORE_KEY = 'DEMOX-IAMPO-SPRO6-TRIAL-8891X';
export const DEMO_PRO_STORE_KEY = 'DEMOX-IAMPO-SPRO6-TRIAL-8891X';
export const DEMO_LITE_STORE_KEY = 'DEMOX-LITEP-OS26-TRIAL-4421X';
export const DEMO_HOTEL_STORE_KEY = 'DEMOX-HOTEL-THPMS-TRIAL-1290X';
export const DEMO_GARAGE_STORE_KEY = 'DEMOX-GARAG-ETH26-TRIAL-7734X';
export const DEMO_GAS_STORE_KEY = 'DEMOX-GAS00-HYBRD-TRIAL-5521X';

// 1. Generate or retrieve unique persistent Device ID (Fingerprint + Hardware Screen Hash)
export function getDeviceId() {
  try {
    let devId = localStorage.getItem(DEVICE_STORAGE_KEY);
    if (!devId) {
      const screenRes = typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : '1920x1080';
      const randStr = Math.random().toString(36).substring(2, 6).toUpperCase();
      const num = Math.floor(1000 + Math.random() * 9000);
      devId = `DEV-${btoa(screenRes).slice(0, 4)}-${randStr}-${num}`;
      localStorage.setItem(DEVICE_STORAGE_KEY, devId);
    }
    return devId;
  } catch {
    return 'DEV-TERMINAL-01';
  }
}

// 2. Pre-configured Resale Registry (Multi-Platform Hierarchy: Store -> Branch -> Device)
export const DEFAULT_RESALE_STORES = [
  // --- 1. IAM POS Pro Demo Store ---
  {
    storeId: 'STORE-PRO-DEMO',
    storeSlug: 'demo-pro',
    storeName: 'ร้านชานมไข่มุก Neon Boba Cafe (Demo IAM POS Pro)',
    ownerKey: DEMO_PRO_STORE_KEY,
    adminUser: 'demo_admin',
    adminPass: 'demo1234',
    adminEmail: 'pro_demo@iampos.com',
    contactPerson: 'คุณเจ้าของร้าน (Demo Pro)',
    phone: '081-234-5678',
    platform: 'iampos',
    edition: 'full',
    isDemoStore: true,
    expiry: '2028-12-31T23:59:59Z',
    maxDevices: 5,
    themeColor: '#10B981',
    branches: [
      {
        id: 'br-01',
        code: 'BKK-SQ1',
        name: 'สาขา 1: สยามสแควร์วัน (Flagship)',
        branchKey: 'SQ1FL-AG99X-82KLP-9V3MT-74CRW',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'เครื่องแคชเชียร์ 1 (Flagship)',
            deviceKey: 'DVK01-SQ1FL-POS01-82KLP-9V3MT',
            role: 'cashier',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          },
          {
            id: 'DEV-SQ1-BARISTA-02',
            name: 'แท็บเล็ตเคาน์เตอร์ชงบาริสต้า (KDS)',
            deviceKey: 'DVK02-SQ1FL-BAR02-44MVT-94PLR',
            role: 'barista',
            isApproved: true,
            status: 'offline',
            boundAt: new Date().toISOString()
          }
        ]
      },
      {
        id: 'br-02',
        code: 'BKK-CLP',
        name: 'สาขา 2: เซ็นทรัลลาดพร้าว ชั้น G',
        branchKey: 'CLP02-FOODP-ARK99-73MVT-94PLR',
        isUnlocked: true,
        devices: [
          {
            id: 'DEV-CLP-CASHIER-01',
            name: 'เครื่องแคชเชียร์ เซ็นทรัลลาดพร้าว',
            deviceKey: 'DVK03-CLP02-POS01-9988X-1122Z',
            role: 'cashier',
            isApproved: true,
            status: 'offline',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  },

  // --- 2. IAM POS Lite Demo Store ---
  {
    storeId: 'STORE-LITE-DEMO',
    storeSlug: 'demo-lite',
    storeName: 'ร้านชาชงดี ชาไทย (Demo IAM POS Lite)',
    ownerKey: DEMO_LITE_STORE_KEY,
    adminUser: 'demo_admin',
    adminPass: 'demo1234',
    adminEmail: 'lite_demo@iampos.com',
    contactPerson: 'คุณชาไทย (Demo Lite)',
    phone: '082-345-6789',
    platform: 'imposlite',
    edition: 'lite',
    isDemoStore: true,
    expiry: '2028-12-31T23:59:59Z',
    maxDevices: 3,
    themeColor: '#F59E0B',
    spreadsheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
    branches: [
      {
        id: 'br-01',
        code: 'LITE-01',
        name: 'สาขาหลัก ตลาดรวมทรัพย์',
        branchKey: 'ASOKE-LITE9-9X82K-LP9V3-MT74C',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'เครื่องแคชเชียร์ Lite (หน้าร้าน)',
            deviceKey: 'DVK01-ASOKE-LITE1-82KLP-9V3MT',
            role: 'cashier',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  },

  // --- 3. HotelTH PMS Demo Hotel ---
  {
    storeId: 'HOTEL-DEMO-01',
    storeSlug: 'demo-hotel',
    storeName: 'เดอะ ริเวอร์ไซด์ บูทีค โฮเทล (Demo HotelTH PMS)',
    ownerKey: DEMO_HOTEL_STORE_KEY,
    adminUser: 'hotel_admin',
    adminPass: 'hotel1234',
    adminEmail: 'hotel_demo@hotelth.com',
    contactPerson: 'คุณสมศักดิ์ ผู้จัดการโรงแรม',
    phone: '038-999-8888',
    platform: 'hotelth',
    edition: 'hotel',
    isDemoStore: true,
    expiry: '2028-12-31T23:59:59Z',
    maxDevices: 5,
    themeColor: '#3B82F6',
    branches: [
      {
        id: 'br-01',
        code: 'FRONT-01',
        name: 'แผนกต้อนรับส่วนหน้า (Front Desk)',
        branchKey: 'FRONT-DESK9-9HOTL-82KLP-9V3MT',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'เคาน์เตอร์ Front Desk 1',
            deviceKey: 'DVK01-FRONT-DESK1-1290X-8899A',
            role: 'front_desk',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  },

  // --- 4. GarageTH Auto Demo Store ---
  {
    storeId: 'GARAGE-DEMO-01',
    storeSlug: 'demo-garage',
    storeName: 'สยามออโต้การาจ คาร์แคร์ (Demo GarageTH Auto)',
    ownerKey: DEMO_GARAGE_STORE_KEY,
    adminUser: 'garage_admin',
    adminPass: 'garage1234',
    adminEmail: 'garage_demo@garageth.com',
    contactPerson: 'ช่างเอก เจ้าของอู่',
    phone: '085-555-4321',
    platform: 'garageth',
    edition: 'garage',
    isDemoStore: true,
    expiry: '2028-12-31T23:59:59Z',
    maxDevices: 3,
    themeColor: '#EF4444',
    branches: [
      {
        id: 'br-01',
        code: 'GARAGE-01',
        name: 'แผนกช่างซ่อม & ตรวจเช็คระยะ',
        branchKey: 'GARAG-EAUTO-99X82-KLP9V-3MT74',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'จุดรับรถ & ออกใบเสนอราคา (Tablet)',
            deviceKey: 'DVK01-GARAG-AUTO1-7734X-3321B',
            role: 'service_advisor',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  },

  // --- 5. Google Apps Script Hybrid Demo ---
  {
    storeId: 'GAS-DEMO-01',
    storeSlug: 'demo-gas',
    storeName: 'คอฟฟี่ บาร์ กาแฟสด (Demo GAS Sheet Hybrid)',
    ownerKey: DEMO_GAS_STORE_KEY,
    adminUser: 'gas_admin',
    adminPass: 'gas1234',
    adminEmail: 'gas_demo@gzcript.com',
    contactPerson: 'คุณพัฒน์ โปรแกรมเมอร์',
    phone: '089-111-9999',
    platform: 'gas',
    edition: 'gas',
    spreadsheetId: '1yH9d_GAS_CoffeeSample_SpreadsheetId',
    isDemoStore: true,
    expiry: '2028-12-31T23:59:59Z',
    maxDevices: 2,
    themeColor: '#6366F1',
    branches: [
      {
        id: 'br-01',
        code: 'GAS-01',
        name: 'จุดขายบาร์กาแฟ',
        branchKey: 'GAS01-SHEET-99X82-KLP9V-3MT74',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'แท็บเล็ตสั่งผ่านชีต',
            deviceKey: 'DVK01-GAS01-SHEET-5521X-1199C',
            role: 'cashier',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  },

  // --- 6. Real Production Store: Siam Tea & Coffee ---
  {
    storeId: 'STORE-8891',
    storeSlug: 'siamtea',
    storeName: 'ร้านชาสยาม Siam Tea & Coffee',
    ownerKey: 'VK7JG-NPHTM-C97JM-9MPGT-3V66T',
    adminUser: 'admin',
    adminPass: 'admin1234',
    adminEmail: 'owner@siamtea.com',
    contactPerson: 'คุณธนพล เจ้าของร้าน',
    phone: '089-876-5432',
    platform: 'iampos',
    edition: 'full',
    isDemoStore: false,
    expiry: '2027-12-31T23:59:59Z',
    maxDevices: 3,
    themeColor: '#10B981',
    branches: [
      {
        id: 'br-01',
        code: 'BKK-01',
        name: 'สาขาหลัก สยามสแควร์',
        branchKey: 'BKK01-SIAMT-EA99X-82KLP-9V3MT',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'เครื่อง POS หน้าร้าน 1 (แคชเชียร์)',
            deviceKey: 'DVK01-SIAMT-EA881-82KLP-9V3MT',
            role: 'cashier',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          },
          {
            id: 'DEV-SIAMTEA-BARISTA-02',
            name: 'จอ KDS ออเดอร์บาร์ชง',
            deviceKey: 'DVK02-SIAMT-EABAR-99X82-44PLR',
            role: 'barista',
            isApproved: true,
            status: 'offline',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  },

  // --- 7. Real Production Store: Cha Lite Thai Tea ---
  {
    storeId: 'STORE-LITE-01',
    storeSlug: 'chalite',
    storeName: 'ร้านชาชงดี ชาไทย (Lite Production)',
    ownerKey: 'LIT01-CHATH-AI99X-82KLP-9V3MT',
    adminUser: 'chalite_admin',
    adminPass: 'admin1234',
    adminEmail: 'chalite@iampos.com',
    contactPerson: 'คุณชาไทย (เจ้าของร้าน)',
    phone: '082-345-6789',
    platform: 'imposlite',
    edition: 'lite',
    spreadsheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
    isDemoStore: false,
    expiry: '2028-12-31T23:59:59Z',
    maxDevices: 3,
    themeColor: '#059669',
    branches: [
      {
        id: 'br-01',
        code: 'LITE-01',
        name: 'สาขาหลัก ตลาดรวมทรัพย์',
        branchKey: 'ASOKE-LITE9-9X82K-LP9V3-MT74C',
        isUnlocked: true,
        devices: [
          {
            id: getDeviceId(),
            name: 'เครื่องแคชเชียร์ Lite ประจำหน้าร้าน',
            deviceKey: 'DVK01-CHATH-AILIT-99X82-KLP9V',
            role: 'cashier',
            isApproved: true,
            status: 'online',
            boundAt: new Date().toISOString()
          }
        ]
      }
    ]
  }
];

export function getResaleDatabase() {
  try {
    const raw = localStorage.getItem(RESALE_DATABASE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
    }
  } catch {}
  return DEFAULT_RESALE_STORES;
}

export function saveResaleDatabase(data) {
  try {
    localStorage.setItem(RESALE_DATABASE_STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function findStoreBySlugOrId(slugOrId) {
  if (!slugOrId) return null;
  const clean = slugOrId.trim().toLowerCase();
  const db = getResaleDatabase();
  return db.find(
    (s) =>
      s.storeSlug?.toLowerCase() === clean ||
      s.storeId?.toLowerCase() === clean ||
      s.ownerKey?.toLowerCase() === clean
  ) || null;
}


// Async Store lookup ensuring new stores created on licensapp.web.app are fetched live from Supabase Master DB
export async function getStoreBySlugOrKeyAsync(slugOrKey) {
  if (!slugOrKey) return null;
  const clean = slugOrKey.trim().toUpperCase();
  const rawClean = slugOrKey.trim().toLowerCase();

  // 1. Try local cache first
  const db = getResaleDatabase();
  const localFound = db.find(
    (s) =>
      s.ownerKey?.toUpperCase() === clean ||
      s.storeId?.toUpperCase() === clean ||
      s.storeSlug?.toLowerCase() === rawClean
  );
  if (localFound) return localFound;

  // 2. Fetch live from Supabase Master DB (licensapp)
  try {
    const remoteStores = await fetchStoresFromMaster();
    if (remoteStores && remoteStores.length > 0) {
      saveResaleDatabase(remoteStores);
      const remoteFound = remoteStores.find(
        (s) =>
          s.ownerKey?.toUpperCase() === clean ||
          s.storeId?.toUpperCase() === clean ||
          s.storeSlug?.toLowerCase() === rawClean
      );
      if (remoteFound) return remoteFound;
    }
  } catch (err) {
    console.warn('[Resale DB] Querying Master DB failed:', err.message);
  }

  return null;
}
