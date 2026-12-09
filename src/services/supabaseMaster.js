import { createClient } from '@supabase/supabase-js';
import { syncStoreTenantToIampos, deleteStoreCascading } from './supabaseStore';

// ค่า Environment Variables สำหรับ Master Licensing Database (Supabase Project: licensapp)
const MASTER_URL = import.meta.env.VITE_SUPABASE_MASTER_URL || 'https://pnhtcxumapthwzawplzd.supabase.co';
const MASTER_KEY = import.meta.env.VITE_SUPABASE_MASTER_ANON_KEY || 'sb_publishable_drd85mFJI26kn2hAnZf1Qw_QkRM2bdv';
const GAS_WEBHOOK_URL = import.meta.env.VITE_GAS_WEBHOOK_URL || '';
const APP_CODE = import.meta.env.VITE_APP_CODE || 'pos_drink';

// สร้าง Supabase Client สำหรับฐานข้อมูลแม่ของเจ้าของระบบ (Master Licensing DB)
export const supabaseMaster = MASTER_URL && MASTER_KEY
  ? createClient(MASTER_URL, MASTER_KEY, {
      // LicensApp is the owner control plane: keep the Supabase Auth session
      // so RLS can verify the owner on every read/write.
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  : null;

/**
 * 1. ตรวจสอบ License Key และโควต้าเครื่องกับ Master Licensing DB
 * @param {string} licenseKey - Store Key ของร้าน เช่น 'NB-STORE-8891-VIPKEY'
 * @param {string} deviceId - รหัสประจำเครื่อง เช่น 'DEV-4F92-8A1C'
 * @param {string} currentDomain - โดเมนที่ใช้งานอยู่ เช่น 'https://iampos.web.app'
 * @param {string} clientType - แพลตฟอร์ม เช่น 'web' หรือ 'gas'
 */
export async function verifyLicenseWithMaster(
  licenseKey,
  deviceId,
  currentDomain = typeof window !== 'undefined' ? window.location.origin : '',
  clientType = 'web'
) {
  // หากมี Google Apps Script Webhook ถูกตั้งค่าไว้ ให้สามารถยิงตรวจผ่าน GAS ได้ด้วย
  if (GAS_WEBHOOK_URL) {
    try {
      const gasRes = await fetch(`${GAS_WEBHOOK_URL}?key=${encodeURIComponent(licenseKey)}&devId=${encodeURIComponent(deviceId)}&domain=${encodeURIComponent(currentDomain)}`);
      if (gasRes.ok) {
        const gasData = await gasRes.json();
        return gasData;
      }
    } catch (e) {
      console.warn('[GAS Webhook] ตรวจสอบผ่าน GAS ไม่สำเร็จ กำลังตรวจตรงกับ Supabase Master...', e.message);
    }
  }

  // หากไม่มี Supabase Master Credentials ให้ใช้ Local Mock Fallback
  if (!supabaseMaster) {
    console.info('[Master DB] กำลังทำงานใน Offline / Local Standalone Mode');
    return null; // ให้ caller ใช้ local verification จาก resale.js
  }

  try {
    const { data, error } = await supabaseMaster.rpc('verify_license_v2', {
      p_app_code: APP_CODE,
      p_license_key: licenseKey,
      p_device_id: deviceId,
      p_request_domain: currentDomain,
      p_client_type: clientType,
      p_device_name: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 50) : 'Browser Device'
    });

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('[Master DB] เรียก RPC verify_license_v2 ไม่สำเร็จ:', err.message);
    return null; // fallback to local check
  }
}

/**
 * 2. ส่งข้อมูล Device ID ให้เจ้าของระบบเพื่อขออนุมัติ
 * @param {string} licenseKey - Store Key
 * @param {string} deviceId - รหัสประจำเครื่อง
 * @param {string} deviceName - ชื่ออุปกรณ์
 */
export async function submitDeviceIdForApproval(licenseKey, deviceId, deviceName = 'POS Client') {
  if (!supabaseMaster) {
    console.info('[Master DB Local] จำลองการบันทึกขออนุมัติเครื่อง:', deviceId);
    return { success: true, mode: 'local' };
  }

  try {
    // ดึง license_id จาก license_key
    // ผ่าน RPC แบบ key-scoped (anon ไม่มีสิทธิ์อ่าน/เขียนตารางตรง)
    const { data, error: devErr } = await supabaseMaster.rpc('register_device_public', {
      p_license_key: licenseKey,
      p_device_id: deviceId,
      p_device_name: deviceName,
      p_registered_domain: typeof window !== 'undefined' ? window.location.origin : ''
    });

    if (devErr) throw devErr;
    if (data && data.success === false) throw new Error('ไม่พบ Store Key นี้ในระบบ');
    return { success: true, mode: 'supabase' };
  } catch (err) {
    console.warn('[Master DB] ขออนุมัติอุปกรณ์ไม่สำเร็จ:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * 3. ส่งข้อมูลแจ้งเตือนไปยัง Google Apps Script Webhook (เช่น บันทึกลง Google Sheets)
 * @param {object} payload - ข้อมูลที่ต้องการส่ง เช่น { event: 'DEVICE_REGISTERED', storeKey, deviceId }
 */
export async function sendTelemetryToGas(payload) {
  if (!GAS_WEBHOOK_URL) return;

  try {
    await fetch(GAS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        appCode: APP_CODE,
        timestamp: new Date().toISOString()
      }),
      mode: 'no-cors'
    });
  } catch (err) {
    console.warn('[GAS Telemetry] ส่งข้อมูลไปยัง Google Apps Script ไม่สำเร็จ:', err.message);
  }
}

/**
 * 4. ดึงรายชื่อร้านค้าและลิขสิทธิ์ทั้งหมดจาก Master Licensing DB (licensapp)
 */
export async function fetchStoresFromMaster() {
  if (!supabaseMaster) return null;
  try {
    const { data: licenses, error } = await supabaseMaster
      .from('store_licenses')
      .select('*, authorized_devices(*), branch_keys(*)');

    if (error) throw error;
    if (!licenses || licenses.length === 0) return null;

    return licenses
      .filter((lic) => lic.store_id !== 'SYSTEM_SOCIAL_CONFIG')
      .map((lic) => {
        const feat = lic.features_json || {};
        const isDemo = feat.is_demo_store !== undefined
          ? feat.is_demo_store
          : (lic.store_id?.includes('DEMO') || lic.license_key?.includes('DEMO') || lic.store_slug?.includes('demo'));

        return {
          storeId: lic.store_id,
          storeSlug: lic.store_slug || lic.store_id.toLowerCase().replace(/[^a-z0-9]/g, ''),
          storeName: lic.store_name,
          ownerKey: lic.license_key,
          adminUser: lic.admin_user || 'admin',
          adminPass: lic.admin_pass || '',
          adminEmail: lic.contact_email || lic.admin_email || '',
          contactPerson: lic.contact_name || lic.contact_person || '',
          phone: lic.contact_phone || '',
          spreadsheetId: feat.spreadsheetId || lic.spreadsheet_id || lic.branches_json?.[0]?.spreadsheetId || '',
          platform: feat.platform || (lic.store_id?.includes('LITE') ? 'imposlite' : lic.store_id?.includes('HOTEL') ? 'hotelth' : lic.store_id?.includes('GARAGE') ? 'garageth' : 'iampos'),
          edition: feat.edition || lic.branches_json?.[0]?.edition || (lic.spreadsheet_id || lic.branches_json?.[0]?.spreadsheetId ? 'lite' : 'full'),
          isDemoStore: Boolean(isDemo),
          expiry: lic.expiry_date || '2028-12-31T23:59:59Z',
          maxDevices: lic.max_devices || 3,
          themeColor: lic.theme_color || '#F59E0B',
          staffMembers: lic.staff_json || [],
          branches: lic.branches_json || [],
          authorizedDevices: (lic.authorized_devices || []).map((d) => ({
            id: d.device_id,
            name: d.device_name || 'อุปกรณ์',
            isApproved: d.is_approved !== false
          }))
        };
      });
  } catch (err) {
    console.warn('[Master DB] ดึงข้อมูลร้านค้าจาก Supabase Master ไม่สำเร็จ:', err.message);
    return null;
  }
}

/**
 * 5. ซิงค์ร้านค้าขึ้น Master Licensing DB (licensapp)
 * @param {object} store - ข้อมูลร้านค้า
 */
export async function syncStoreToMaster(store) {
  if (!supabaseMaster || !store?.storeId) return;

  try {
    const branchesWithSpreadsheet = Array.isArray(store.branches)
      ? store.branches.map((b) => ({ ...b, edition: store.edition || (store.spreadsheetId ? 'lite' : 'full'), spreadsheetId: store.spreadsheetId || '' }))
      : [{ id: 'br-01', name: 'สาขาหลัก', edition: store.edition || (store.spreadsheetId ? 'lite' : 'full'), spreadsheetId: store.spreadsheetId || '' }];

    const payload = {
      app_code: 'pos_drink',
      store_id: store.storeId,
      store_slug: store.storeSlug || store.storeId.toLowerCase().replace(/[^a-z0-9]/g, ''),
      store_name: store.storeName,
      license_key: store.ownerKey,
      admin_user: store.adminUser || 'admin',
      ...(store.adminPass ? { admin_pass: store.adminPass } : {}),
      contact_name: store.contactPerson || '',
      contact_phone: store.phone || '',
      contact_email: store.adminEmail || '',
      theme_color: store.themeColor || '#F59E0B',
      max_devices: store.maxDevices || 3,
      status: 'active',
      features_json: {
        is_demo_store: !!store.isDemoStore,
        edition: store.edition || 'lite',
        platform: store.platform || 'imposlite',
        spreadsheetId: store.spreadsheetId || ''
      },
      staff_json: store.staffMembers || [],
      branches_json: branchesWithSpreadsheet,
      expiry_date: store.expiry || '2028-12-31T23:59:59Z'
    };

    const { data: lic, error: licErr } = await supabaseMaster
      .from('store_licenses')
      .upsert([payload], { onConflict: 'app_code,store_id' })
      .select()
      .single();

    if (licErr) {
      console.error('[Master DB] ซิงค์ร้านค้าขึ้น Master DB ไม่สำเร็จ:', licErr.message);
      throw licErr;
    }

    // ซิงค์ authorized devices
    if (lic?.id && store.authorizedDevices && store.authorizedDevices.length > 0) {
      for (const dev of store.authorizedDevices) {
        await supabaseMaster.from('authorized_devices').upsert([
          {
            license_id: lic.id,
            device_id: dev.id,
            device_name: dev.name || 'อุปกรณ์',
            is_approved: dev.isApproved !== false
          }
        ], { onConflict: 'license_id,device_id' });
      }
    }
    // ซิงค์ร้านค้าลง iampos stores table ด้วย
    syncStoreTenantToIampos(store);
  } catch (err) {
    console.warn('[Master DB] ซิงค์ร้านค้าขึ้น Master DB ไม่สำเร็จ:', err.message);
  }
}

/**
 * 6. ลบร้านค้าออกจาก Master Licensing DB พร้อมสั่ง CASCADE ล้างข้อมูลลูกทุกตารางใน iampos
 * @param {string} storeId - รหัสร้านค้า
 */
export async function deleteStoreFromMaster(storeId) {
  if (!storeId) return;
  try {
    if (supabaseMaster) {
      await supabaseMaster.from('store_licenses').delete().eq('store_id', storeId);
    }
    // สั่ง CASCADE ล้างข้อมูลร้านค้าทั้งหมดใน iampos
    await deleteStoreCascading(storeId);
    console.log('[Master & Store DB] ลบร้านค้าและข้อมูลทุกตารางเรียบร้อยแล้ว:', storeId);
  } catch (err) {
    console.warn('[Master DB] ลบร้านค้าออกจาก Master DB ไม่สำเร็จ:', err.message);
  }
}


/**
 * 7. ค่าคอนฟิก Social Login API กลาง — เก็บเฉพาะ public identifiers
 * (Client ID / App ID / LIFF ID) เท่านั้น
 *
 * Secret ทั้งหมด (LINE Channel Secret, SMS API Key, service role key)
 * ต้องอยู่ใน Supabase Edge Function / server environment เท่านั้น
 */
const SOCIAL_CONFIG_KEY = 'social_login';

export const DEFAULT_SOCIAL_CONFIG = {
  pro: {
    domain: 'https://iampos.web.app',
    lineChannelId: '2004819283',
    lineLiffId: '',
    googleClientId: '1071455706763-7n8l9j0k1m2o3p4q.apps.googleusercontent.com',
    facebookAppId: '1382947192564810',
    smsOtpSenderName: 'IAMPOS'
  },
  lite: {
    domain: 'https://imposlite.web.app',
    lineChannelId: '2004819283',
    lineLiffId: '',
    googleClientId: '1071455706763-7n8l9j0k1m2o3p4q.apps.googleusercontent.com',
    facebookAppId: '1382947192564810',
    smsOtpSenderName: 'IAMPOS'
  },
  hotelth: {
    domain: 'https://hotelth.web.app',
    lineChannelId: '',
    lineLiffId: '',
    googleClientId: '',
    facebookAppId: '',
    smsOtpSenderName: 'HOTELTH'
  },
  garageth: {
    domain: 'https://garageth.web.app',
    lineChannelId: '',
    lineLiffId: '',
    googleClientId: '',
    facebookAppId: '',
    smsOtpSenderName: 'GARAGE'
  },
  gas: {
    domain: 'https://script.google.com',
    lineChannelId: '',
    lineLiffId: '',
    googleClientId: '',
    facebookAppId: '',
    smsOtpSenderName: ''
  },
  custom: {
    domain: '',
    lineChannelId: '',
    lineLiffId: '',
    googleClientId: '',
    facebookAppId: '',
    smsOtpSenderName: ''
  }
};

export function sanitizeSocialConfig(config = {}) {
  const clean = {};
  Object.entries(config || {}).forEach(([platform, value]) => {
    if (!value || typeof value !== 'object') return;
    const { smsOtpApiKey, lineChannelSecret, ...safe } = value;
    clean[platform] = safe;
  });
  return clean;
}

function mergeSocialConfig(remote) {
  const merged = {};
  Object.keys(DEFAULT_SOCIAL_CONFIG).forEach((platform) => {
    merged[platform] = {
      ...DEFAULT_SOCIAL_CONFIG[platform],
      ...((remote && remote[platform]) || {})
    };
  });
  return sanitizeSocialConfig(merged);
}

export async function fetchCentralSocialConfigFromMaster() {
  if (!supabaseMaster) {
    try {
      const cached = localStorage.getItem('iampos_central_social_login_config');
      return cached ? mergeSocialConfig(JSON.parse(cached)) : DEFAULT_SOCIAL_CONFIG;
    } catch {
      return DEFAULT_SOCIAL_CONFIG;
    }
  }

  try {
    const { data, error } = await supabaseMaster
      .from('app_configs')
      .select('value, updated_at')
      .eq('app_code', 'pos_drink')
      .eq('config_key', SOCIAL_CONFIG_KEY)
      .maybeSingle();

    if (!error && data?.value) {
      const merged = mergeSocialConfig(data.value);
      try {
        localStorage.setItem('iampos_central_social_login_config', JSON.stringify(merged));
      } catch {}
      return merged;
    }
  } catch (err) {
    console.warn('[Master DB] ไม่สามารถดึง Central Social Config:', err.message);
  }

  try {
    const cached = localStorage.getItem('iampos_central_social_login_config');
    return cached ? mergeSocialConfig(JSON.parse(cached)) : DEFAULT_SOCIAL_CONFIG;
  } catch {
    return DEFAULT_SOCIAL_CONFIG;
  }
}

/**
 * 8. บันทึกค่าคอนฟิก Social Login API กลาง (owner-only ผ่าน RLS)
 */
export async function saveCentralSocialConfigToMaster(config) {
  const sanitized = sanitizeSocialConfig(config);
  try {
    localStorage.setItem('iampos_central_social_login_config', JSON.stringify(sanitized));
  } catch {}

  if (!supabaseMaster) {
    return { success: false, error: 'ยังไม่ได้ตั้งค่า Supabase Master URL / Anon Key' };
  }

  const { data: sessionData } = await supabaseMaster.auth.getSession();
  const user = sessionData?.session?.user;
  if (!user) {
    return { success: false, error: 'ต้องเข้าสู่ระบบเจ้าของก่อนบันทึกการตั้งค่า' };
  }

  try {
    const { error } = await supabaseMaster
      .from('app_configs')
      .upsert(
        [
          {
            app_code: 'pos_drink',
            config_key: SOCIAL_CONFIG_KEY,
            value: sanitized,
            is_public: true,
            updated_by: user.id,
            updated_at: new Date().toISOString()
          }
        ],
        { onConflict: 'app_code,config_key' }
      );

    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.error('[Master DB] บันทึก Central Social Config ไม่สำเร็จ:', err.message);
    return { success: false, error: err.message };
  }
}
