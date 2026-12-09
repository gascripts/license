// License Key Management & Verification Engine for Owner / Resale

export const LICENSE_STORAGE_KEY = 'neon_boba_license_v2';
export const BRANCH_KEYS_STORAGE_KEY = 'neon_boba_branch_keys_v2';

// Pre-configured official valid keys for testing & demonstration
export const PRESET_LICENSE_KEYS = [
  {
    key: 'NB-MASTER-2027-SUPER',
    label: 'Master License (ตลอดชีพ 2027)',
    type: 'master',
    expiry: '2027-12-31T23:59:59Z',
    maxBranches: 10,
    features: ['all', 'multi_branch', 'advanced_inventory', 'vip_support']
  },
  {
    key: 'NB-BIZ-365D-PROKEY',
    label: 'Business License (1 ปีเต็ม)',
    type: 'business',
    expiry: '2027-11-22T23:59:59Z',
    maxBranches: 3,
    features: ['all', 'inventory', 'customer_portal']
  },
  {
    key: 'NB-TRIAL-30D-DEMO',
    label: 'Trial License (30 วัน)',
    type: 'trial',
    expiry: '2026-12-22T23:59:59Z',
    maxBranches: 1,
    features: ['basic_pos', 'inventory']
  },
  {
    key: 'NB-EXPIRED-TEST-KEY',
    label: 'Expired Key (สำหรับทดสอบคีย์หมดอายุ)',
    type: 'expired',
    expiry: '2026-01-01T00:00:00Z',
    maxBranches: 1,
    features: []
  }
];

export const VALID_BRANCH_KEYS = {
  'NB-BRANCH-CENTRAL-LP': { branchId: 'br-02', name: 'สาขา 2: เซ็นทรัลลาดพร้าว' },
  'NB-BRANCH-KU-VILLAGE': { branchId: 'br-03', name: 'สาขา 3: ม.เกษตรฯ บาร์ชา' },
  'NB-BRANCH-CHULA-SAMYAN': { branchId: 'br-04', name: 'สาขา 4: สามย่านมิตรทาวน์' }
};

export function getStoredLicense() {
  try {
    const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}

  // Default active master license for immediate out-of-the-box readiness
  return {
    key: 'NB-MASTER-2027-SUPER',
    type: 'master',
    registeredTo: 'เจ้าของร้าน (Owner Store)',
    expiry: '2027-12-31T23:59:59Z',
    activatedAt: new Date().toISOString(),
    status: 'active',
    maxBranches: 10
  };
}

export function saveLicense(license) {
  try {
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(license));
  } catch {}
}

export function validateLicenseKey(inputKey) {
  const cleanKey = inputKey.trim().toUpperCase();
  const matched = PRESET_LICENSE_KEYS.find((k) => k.key.toUpperCase() === cleanKey);

  if (!matched) {
    // Also accept dynamic format: NB-PRO-YYYY-XXXX
    if (cleanKey.startsWith('NB-PRO-') || cleanKey.startsWith('NB-BIZ-')) {
      const now = new Date();
      now.setFullYear(now.getFullYear() + 1);
      return {
        valid: true,
        key: cleanKey,
        type: 'business',
        expiry: now.toISOString(),
        maxBranches: 5,
        status: 'active'
      };
    }
    return { valid: false, error: 'รหัส Key ไม่ถูกต้อง กรุณาตรวจสอบรหัสอีกครั้ง' };
  }

  const isExpired = new Date(matched.expiry).getTime() < Date.now();
  if (isExpired) {
    return {
      valid: false,
      isExpired: true,
      error: `รหัส Key นี้หมดอายุแล้วตั้งแต่วันที่ ${new Date(matched.expiry).toLocaleDateString('th-TH')}`
    };
  }

  return {
    valid: true,
    key: matched.key,
    type: matched.type,
    expiry: matched.expiry,
    maxBranches: matched.maxBranches,
    status: 'active'
  };
}

export function validateBranchKey(inputKey) {
  const cleanKey = inputKey.trim().toUpperCase();
  const matched = VALID_BRANCH_KEYS[cleanKey];
  if (matched) {
    return { valid: true, ...matched };
  }
  if (cleanKey.startsWith('NB-BR-') && cleanKey.length >= 10) {
    return { valid: true, branchId: `br-custom-${Date.now()}`, name: `สาขาเพิ่มเติม (${cleanKey.slice(-4)})` };
  }
  return { valid: false, error: 'Branch License Key ไม่ถูกต้อง' };
}
