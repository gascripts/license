// Enhanced Domain & Platform Registry Configuration for LicensApp
export const PLATFORM_OPTIONS = [
  {
    id: 'iampos',
    name: 'IAM POS Pro (ระบบเต็ม)',
    defaultDomain: 'https://iampos.web.app',
    badge: 'Pro Full',
    color: 'emerald',
    description: 'ระบบร้านค้าเต็มรูปแบบ Cloud Realtime + Multi-Device + KDS + Barista'
  },
  {
    id: 'imposlite',
    name: 'IAM POS Lite (ระบบเครื่องดื่ม/ร้านค้าไว)',
    defaultDomain: 'https://imposlite.web.app',
    badge: 'Lite Fast',
    color: 'amber',
    description: 'ระบบร้านเครื่องดื่มความเร็วสูง ผูกชีตสต็อก & PromptPay อัตโนมัติ'
  },
  {
    id: 'hotelth',
    name: 'HOTELTH (ระบบบริหารจัดการโรงแรม & รีสอร์ท)',
    defaultDomain: 'https://hotelth.web.app',
    badge: 'Hotel PMS',
    color: 'blue',
    description: 'แพลตฟอร์มจัดการห้องพัก จองห้อง PMS, พอร์ทัลผู้เช่า และรูมเซอร์วิส'
  },
  {
    id: 'garageth',
    name: 'GARAGETH (ระบบอู่ซ่อมรถ & คาร์แคร์)',
    defaultDomain: 'https://garageth.web.app',
    badge: 'Garage Auto',
    color: 'rose',
    description: 'ระบบใบเสนอราคา ออกใบแจ้งหนี้ ซ่อมบำรุงรถยนต์และอะไหล่'
  },
  {
    id: 'gas',
    name: 'Google Apps Script (GAS Hybrid)',
    defaultDomain: 'https://script.google.com',
    badge: 'GAS Hybrid',
    color: 'indigo',
    description: 'ระบบฐานข้อมูลชีต 0 เซิร์ฟเวอร์คอสต์ Web App ไฮบริด'
  },
  {
    id: 'custom_web',
    name: 'ระบบเว็บใหม่ / พันธมิตร (Custom Web App)',
    defaultDomain: 'https://custom-pos.web.app',
    badge: 'Custom API',
    color: 'purple',
    description: 'เว็บแอปร้านค้าหรือโดเมนที่จะเข้ามาเชื่อมต่อใหม่ผ่าน API'
  }
];

export const INITIAL_DOMAIN_GROUPS = [
  {
    id: 'grp-iampos',
    platform: 'iampos',
    name: 'IAM POS Pro Platform',
    primaryDomain: 'https://iampos.web.app',
    aliases: ['https://iampos.firebaseapp.com'],
    status: 'active',
    sslVerified: true,
    apiKey: 'KEY_API_PRO_9898_SECURE',
    note: 'โปรดักชันหลักของระบบ IAM POS Pro'
  },
  {
    id: 'grp-imposlite',
    platform: 'imposlite',
    name: 'IAM POS Lite Platform',
    primaryDomain: 'https://imposlite.web.app',
    aliases: ['https://imposlite.firebaseapp.com'],
    status: 'active',
    sslVerified: true,
    apiKey: 'KEY_API_LITE_4421_FAST',
    note: 'โปรดักชันระบบเครื่องดื่ม Lite'
  },
  {
    id: 'grp-hotelth',
    platform: 'hotelth',
    name: 'HotelTH PMS Platform',
    primaryDomain: 'https://hotelth.web.app',
    aliases: ['https://hotelth.firebaseapp.com'],
    status: 'active',
    sslVerified: true,
    apiKey: 'KEY_API_HOTEL_8812_PMS',
    note: 'แพลตฟอร์มบริหารจัดการโรงแรมและที่พัก'
  },
  {
    id: 'grp-garageth',
    platform: 'garageth',
    name: 'GarageTH Service Platform',
    primaryDomain: 'https://garageth.web.app',
    aliases: ['https://garageth.firebaseapp.com'],
    status: 'active',
    sslVerified: true,
    apiKey: 'KEY_API_GARAGE_3310_AUTO',
    note: 'แพลตฟอร์มบริหารอู่ซ่อมรถและบริการ'
  },
  {
    id: 'grp-gas',
    platform: 'gas',
    name: 'Google Apps Script Hybrid Backends',
    primaryDomain: 'https://script.google.com',
    aliases: ['https://docs.google.com/spreadsheets'],
    status: 'active',
    sslVerified: true,
    apiKey: 'KEY_API_GAS_5521_HYBRID',
    note: 'การเชื่อมต่อ GAS Webhook & Spreadsheet Cloud'
  }
];

export const DOMAIN_GROUPS_STORAGE_KEY = 'licensapp_domain_groups_v4';
export const MASTER_STORES_STORAGE_KEY = 'licensapp_master_stores_v4';
export const STORE_MESSAGES_STORAGE_KEY = 'licensapp_store_messages_v4';

export function getStoredDomainGroups() {
  try {
    const raw = localStorage.getItem(DOMAIN_GROUPS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
    }
  } catch {}
  return INITIAL_DOMAIN_GROUPS;
}

export function saveStoredDomainGroups(groups) {
  try {
    localStorage.setItem(DOMAIN_GROUPS_STORAGE_KEY, JSON.stringify(groups));
  } catch {}
}

// Store Messages / Broadcasts
export function getStoredStoreMessages() {
  try {
    const raw = localStorage.getItem(STORE_MESSAGES_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'msg-01',
      targetStoreId: 'ALL',
      targetDomain: 'ALL',
      title: 'แจ้งอัปเดตระบบศูนย์กลางความปลอดภัย & Social Login API',
      content: 'ระบบได้ทำการเชื่อมต่อระบบ Social Login API และเพิ่มความเสถียรของฐานข้อมูล Multi-tenant เรียบร้อยแล้ว',
      sender: 'Super Admin',
      priority: 'info', // 'info' | 'warning' | 'urgent'
      createdAt: new Date().toISOString()
    }
  ];
}

export function saveStoredStoreMessages(messages) {
  try {
    localStorage.setItem(STORE_MESSAGES_STORAGE_KEY, JSON.stringify(messages));
  } catch {}
}
