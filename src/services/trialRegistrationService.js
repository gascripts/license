// Multi-Tenant Registration & Trial Sandbox Database Service
// Supports:
// 1. New store requests demo/trial from website login screen with Device Fingerprint & Hardware Hash
// 2. Creates instant temporary isolated sandbox database
// 3. LicensApp Super Admin can 1-Click Convert Demo to Production Real Store seamlessly!

import { generateWindowsCdKey } from '../utils/cdkey';
import { supabaseMaster } from './supabaseMaster';

export const TRIAL_APPLICATIONS_KEY = 'licensapp_trial_applications_v4';

// 1. Submit Trial / Demo Application from Client Device
export async function submitTrialApplication({
  domain,
  platform = 'imposlite',
  deviceId,
  storeName,
  contactName,
  phone,
  email,
  desiredSlug
}) {
  const trialId = `TRIAL-${Math.floor(1000 + Math.random() * 9000)}`;
  const trialKey = generateWindowsCdKey();
  const slug = desiredSlug || (storeName || 'trial').toLowerCase().replace(/[^a-z0-9]/g, '');

  const newApp = {
    id: trialId,
    storeId: trialId,
    storeSlug: slug,
    storeName: storeName || 'ร้านค้าทดลองใช้งาน',
    contactPerson: contactName || '',
    phone: phone || '',
    adminEmail: email || '',
    adminUser: slug || 'admin',
    adminPass: '12345678',
    platform,
    edition: platform === 'iampos' ? 'full' : platform,
    deviceId,
    trialKey,
    status: 'trial_active', // 'trial_active' | 'converted_to_production' | 'rejected'
    appliedAt: new Date().toISOString(),
    expiry: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 Days Trial
    maxDevices: 1, // Strict 1-device lock for trial
    authorizedDevices: [
      {
        id: deviceId,
        name: 'เครื่องที่ลงทะเบียนขอ Demo (Device Locked)',
        addedAt: new Date().toISOString(),
        isApproved: true
      }
    ],
    branches: [
      {
        id: 'br-01',
        code: 'BR-01',
        name: 'สาขาหลัก (Trial Sandbox)',
        branchKey: generateWindowsCdKey(),
        isUnlocked: true
      }
    ]
  };

  // Save to Local Applications
  const apps = getStoredTrialApplications();
  const updated = [newApp, ...apps];
  saveStoredTrialApplications(updated);

  // Sync to Supabase Master if available
  if (supabaseMaster) {
    try {
      await supabaseMaster.from('store_licenses').upsert([
        {
          app_code: 'pos_drink',
          store_id: trialId,
          store_slug: slug,
          store_name: newApp.storeName,
          license_key: trialKey,
          admin_user: newApp.adminUser,
          admin_pass: newApp.adminPass,
          contact_person: contactName,
          contact_phone: phone,
          is_demo_store: true,
          status: 'trial_active',
          max_devices: 1,
          expiry_date: newApp.expiry,
          branches_json: newApp.branches
        }
      ], { onConflict: 'store_id' });
    } catch (e) {
      console.warn('Sync trial app to master db warning:', e.message);
    }
  }

  return { success: true, application: newApp };
}

// 2. Get Stored Trial Applications
export function getStoredTrialApplications() {
  try {
    const raw = localStorage.getItem(TRIAL_APPLICATIONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'TRIAL-9912',
      storeId: 'TRIAL-9912',
      storeSlug: 'boba-fresh',
      storeName: 'ร้านชาไข่มุก โบบาเฟรช (ขอทดลอง Demo)',
      contactPerson: 'คุณกิตติพงษ์',
      phone: '081-999-7777',
      adminEmail: 'boba.fresh@gmail.com',
      adminUser: 'bobafresh',
      adminPass: '12345678',
      platform: 'imposlite',
      edition: 'lite',
      deviceId: 'DEV-1920-A8F2-4411',
      trialKey: 'TRL01-BOBAF-RESH9-9X82K-LP9V3',
      status: 'trial_active',
      appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      expiry: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
      maxDevices: 1,
      authorizedDevices: [
        {
          id: 'DEV-1920-A8F2-4411',
          name: 'เครื่องที่ลงทะเบียนขอ Demo (Device Locked)',
          addedAt: new Date().toISOString(),
          isApproved: true
        }
      ],
      branches: [
        { id: 'br-01', code: 'BR-01', name: 'สาขาหลัก', branchKey: 'BRK01-BOBAF-RESH9-9X82K-LP9V3', isUnlocked: true }
      ]
    }
  ];
}

export function saveStoredTrialApplications(apps) {
  try {
    localStorage.setItem(TRIAL_APPLICATIONS_KEY, JSON.stringify(apps));
  } catch {}
}

// 3. Convert Demo Store to Full Production Store (1-Click Seamless Transition)
export function convertTrialToProduction(trialStore, options = {}) {
  const expiryDate = options.expiry || '2028-12-31T23:59:59Z';
  const maxDevices = options.maxDevices || 3;

  // Keep same Store ID, Slug, and License Key so customer data & setup is NOT lost!
  const productionStore = {
    ...trialStore,
    isDemoStore: false,
    status: 'active',
    expiry: expiryDate,
    maxDevices: maxDevices,
    ownerKey: trialStore.trialKey || trialStore.ownerKey // Seamless reuse of key
  };

  // Mark trial application as converted
  const apps = getStoredTrialApplications().map((a) =>
    a.id === trialStore.id ? { ...a, status: 'converted_to_production' } : a
  );
  saveStoredTrialApplications(apps);

  return productionStore;
}
