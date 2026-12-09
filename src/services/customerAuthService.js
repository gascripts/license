// Unified Customer Authentication Service for IAM POS (Pro & Lite)
// Integrates Official Social Login APIs: Phone SMS OTP, Google GIS/Firebase, Facebook SDK, and LINE LIFF / OAuth 2.1
// Multi-Store & Multi-Branch Tenant Partitioning Support

import { firebaseApp } from './firebaseConfig';
import {
  executeGoogleLoginApi,
  executeFacebookLoginApi,
  executeLineLoginApi,
  initLiffCustomerSession,
  getActiveLineLiffId,
  sendPhoneOtpApi,
  verifyPhoneOtpApi,
  getSocialAuthConfig,
  saveSocialAuthConfig,
  checkLineLoginCallback
} from './socialLoginApi';

export {
  sendPhoneOtpApi,
  verifyPhoneOtpApi,
  getSocialAuthConfig,
  saveSocialAuthConfig,
  initLiffCustomerSession,
  getActiveLineLiffId
};

const STORAGE_KEY = 'iampos_active_customer_session';
const PRO_MEMBER_KEY = 'neon_boba_current_customer_member';
const authChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('iampos_customer_auth_channel')
  : null;

/**
 * Get active Store Tenant Key for Multi-Store / Multi-Branch Isolation
 * Ensures Customer Stamps, Points & Tiers are strictly partitioned per store
 */
export function getActiveStoreTenantKey() {
  if (typeof window === 'undefined') return 'DEFAULT_STORE';
  try {
    // 1. From URL parameters: ?store=..., ?shop=..., ?storeKey=...
    const p = new URLSearchParams(window.location.search);
    const paramKey = p.get('store') || p.get('shop') || p.get('storeKey') || p.get('tenant');
    if (paramKey) return String(paramKey).trim().toUpperCase();

    // 2. From Lite Store Key (resale / license key)
    const liteKey = localStorage.getItem('iampos_lite_store_key') || localStorage.getItem('iampos_lite_store_name');
    if (liteKey) return String(liteKey).trim().toUpperCase();

    // 3. From Pro Store session
    const proStoreRaw = localStorage.getItem('neon_boba_current_store');
    if (proStoreRaw) {
      const s = JSON.parse(proStoreRaw);
      if (s.id || s.storeName) return String(s.id || s.storeName).trim().toUpperCase();
    }
  } catch (e) {}
  return 'DEFAULT_STORE';
}

/**
 * Resolve loyalty stamps and points partitioned by Store Tenant
 */
export function resolveLoyaltyData(identifier, targetTenant = null) {
  let stamps = 0;
  let points = 0;
  let tier = 'Member';

  if (!identifier) return { stamps, points, tier };

  const tenantKey = targetTenant || getActiveStoreTenantKey();
  const cleanId = String(identifier).replace(/[^a-zA-Z0-9_]/g, '');

  try {
    // Check store-tenant partitioned loyalty storage
    const storeLoyaltyKey = `iampos_loyalty_${tenantKey}_${cleanId}`;
    const rawSaved = localStorage.getItem(storeLoyaltyKey);
    if (rawSaved) {
      const parsed = JSON.parse(rawSaved);
      return {
        stamps: parsed.stamps !== undefined ? parsed.stamps : 0,
        points: parsed.points !== undefined ? parsed.points : 0,
        tier: parsed.tier || 'Member',
        name: parsed.name,
        email: parsed.email
      };
    }

    // Check Pro members database partitioned by tenant
    const rawMembers = localStorage.getItem('neon_boba_members_v2');
    if (rawMembers) {
      const list = JSON.parse(rawMembers);
      const found = list.find((m) => {
        const matchesStore = !m.storeKey || m.storeKey === tenantKey;
        const matchesId = (m.phone && m.phone.replace(/[^0-9]/g, '') === cleanId) ||
                          (m.id && m.id === identifier) ||
                          (m.email && m.email.toLowerCase() === identifier.toLowerCase());
        return matchesStore && matchesId;
      });
      if (found) {
        return {
          stamps: found.stamps !== undefined ? found.stamps : 0,
          points: found.points !== undefined ? found.points : 0,
          tier: found.tier || 'Member',
          name: found.name,
          email: found.email
        };
      }
    }

    // Check Lite sales history filtered by store tenant (1 cup = 1 stamp)
    const rawHistory = localStorage.getItem('iampos_lite_history');
    if (rawHistory) {
      const history = JSON.parse(rawHistory);
      const matched = history.filter((o) => {
        const matchesStore = !o.storeKey || o.storeKey === tenantKey;
        const matchesCustomer = o.customerPhone && o.customerPhone.replace(/[^0-9]/g, '') === cleanId;
        return matchesStore && matchesCustomer;
      });
      if (matched.length > 0) {
        const totalCups = matched.reduce((sum, o) => sum + (Number(o.totalCups) || 1), 0);
        stamps = totalCups % 10;
        points = totalCups * 10;
        if (points >= 500) tier = 'VIP';
        else if (points >= 200) tier = 'Gold';
        else if (points >= 100) tier = 'Silver';
      }
    }
  } catch (e) {
    console.warn('[CustomerAuth] resolveLoyaltyData error:', e);
  }

  return { stamps, points, tier };
}

/**
 * Save / Update Customer Loyalty points and stamps strictly per store tenant
 */
export function saveStoreCustomerLoyalty(identifier, loyaltyData, targetTenant = null) {
  if (!identifier || typeof window === 'undefined') return;
  const tenantKey = targetTenant || getActiveStoreTenantKey();
  const cleanId = String(identifier).replace(/[^a-zA-Z0-9_]/g, '');
  const storeLoyaltyKey = `iampos_loyalty_${tenantKey}_${cleanId}`;

  try {
    const existing = resolveLoyaltyData(identifier, tenantKey);
    const updated = {
      ...existing,
      ...loyaltyData,
      storeKey: tenantKey,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(storeLoyaltyKey, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('[CustomerAuth] saveStoreCustomerLoyalty error:', e);
  }
}

/**
 * Register or update member in store database across Lite & Pro.
 * Automatically grants welcome loyalty bonus stamp (1 stamp = 1/10 cups) & points upon registration!
 */
export function registerOrUpdateStoreMember(customer, targetTenant = null) {
  if (!customer || typeof window === 'undefined') return customer;

  const tenantKey = targetTenant || customer.tenantKey || getActiveStoreTenantKey();
  const cleanId = String(customer.id || customer.lineUserId || customer.phone || 'cust').replace(/[^a-zA-Z0-9_]/g, '');
  const cleanPhone = customer.phone ? String(customer.phone).replace(/[^0-9]/g, '') : '';

  try {
    // 1. Resolve existing loyalty data or initialize with Welcome Bonus!
    const existing = resolveLoyaltyData(cleanId, tenantKey);
    const existingStamps = Number(existing.stamps) || 0;
    const existingPoints = Number(existing.points) || 0;

    // Welcome bonus: At least 1 stamp and 10 points upon registration
    const stamps = Math.max(existingStamps, 1);
    const points = Math.max(existingPoints, 10);
    const tier = existing.tier && existing.tier !== 'Member' ? existing.tier : (customer.tier || 'Member');

    // 2. Generate permanent Member ID if not present
    const providerTag = (customer.provider || 'LINE').toUpperCase().slice(0, 4);
    const memberId = customer.memberId || existing.memberId || `MEM-${providerTag}-${cleanId.slice(-4) || Math.floor(1000 + Math.random() * 9000)}`;

    const memberRecord = {
      ...customer,
      memberId,
      id: customer.id || memberId,
      tenantKey,
      storeKey: tenantKey,
      name: customer.name || existing.name || 'ลูกค้าสมาชิก',
      phone: cleanPhone || existing.phone || '',
      email: customer.email || existing.email || '',
      avatar: customer.avatar || existing.avatar || '',
      provider: customer.provider || 'line',
      isRegistered: true,
      memberSince: customer.memberSince || existing.memberSince || new Date().toISOString(),
      stamps,
      points,
      tier,
      freeCupsEarned: existing.freeCupsEarned || 0,
      totalOrders: existing.totalOrders || 0,
      totalSpent: existing.totalSpent || 0,
      welcomeBonusGranted: true,
      updatedAt: new Date().toISOString()
    };

    // 3. Save to Store Loyalty Store (tenant partitioned)
    saveStoreCustomerLoyalty(cleanId, memberRecord, tenantKey);
    if (cleanPhone && cleanPhone !== cleanId) {
      saveStoreCustomerLoyalty(cleanPhone, memberRecord, tenantKey);
    }
    saveStoreCustomerLoyalty(memberId, memberRecord, tenantKey);

    // 4. Save to Lite Store Member List
    const liteMembersKey = `iampos_lite_members_${tenantKey}`;
    let liteMembers = [];
    try {
      const rawLite = localStorage.getItem(liteMembersKey);
      if (rawLite) liteMembers = JSON.parse(rawLite);
    } catch {}
    const idxLite = liteMembers.findIndex(m => m.memberId === memberId || (cleanPhone && m.phone === cleanPhone) || m.id === memberRecord.id);
    if (idxLite >= 0) {
      liteMembers[idxLite] = { ...liteMembers[idxLite], ...memberRecord };
    } else {
      liteMembers.unshift(memberRecord);
    }
    localStorage.setItem(liteMembersKey, JSON.stringify(liteMembers));

    // Cache in Lite quick customer cache so POS cashier finds immediately
    if (cleanPhone) {
      localStorage.setItem('iampos_lite_customer_' + cleanPhone, JSON.stringify(memberRecord));
    }
    localStorage.setItem('iampos_lite_customer_' + memberId, JSON.stringify(memberRecord));
    localStorage.setItem('iampos_lite_customer_' + cleanId, JSON.stringify(memberRecord));

    // 5. Save to Pro Store Member List (neon_boba_members_v2)
    let proMembers = [];
    try {
      const rawPro = localStorage.getItem('neon_boba_members_v2');
      if (rawPro) proMembers = JSON.parse(rawPro);
    } catch {}
    const idxPro = proMembers.findIndex(m => m.id === memberId || (cleanPhone && m.phone === cleanPhone) || m.id === memberRecord.id);
    const proMemberFormat = {
      id: memberId,
      name: memberRecord.name,
      phone: memberRecord.phone || '-',
      pin: memberRecord.pin || '1234',
      email: memberRecord.email || `${memberId.toLowerCase()}@iampos.store`,
      avatar: memberRecord.avatar,
      provider: memberRecord.provider,
      tier: memberRecord.tier,
      points: memberRecord.points,
      stamps: memberRecord.stamps,
      freeCupVouchers: memberRecord.freeCupsEarned || 0,
      totalSpent: memberRecord.totalSpent || 0,
      joinDate: memberRecord.memberSince ? memberRecord.memberSince.split('T')[0] : new Date().toISOString().split('T')[0],
      storeKey: tenantKey
    };
    if (idxPro >= 0) {
      proMembers[idxPro] = { ...proMembers[idxPro], ...proMemberFormat };
    } else {
      proMembers.unshift(proMemberFormat);
    }
    localStorage.setItem('neon_boba_members_v2', JSON.stringify(proMembers));

    return memberRecord;
  } catch (e) {
    console.error('[CustomerAuth] registerOrUpdateStoreMember error:', e);
    return customer;
  }
}

/**
 * Update Customer Profile (name, phone, email) from Member Card
 */
export function updateCustomerProfile({ name, phone, email }) {
  const current = getLoggedInCustomer();
  if (!current) return null;

  const tenantKey = getActiveStoreTenantKey();
  const updated = {
    ...current,
    name: name !== undefined ? name.trim() : current.name,
    phone: phone !== undefined ? phone.trim().replace(/[^0-9]/g, '') : current.phone,
    email: email !== undefined ? email.trim() : current.email
  };

  if (updated.name) {
    try { localStorage.setItem('iampos_customer_profile_name', updated.name); } catch {}
  }

  const registered = registerOrUpdateStoreMember(updated, tenantKey);
  setLoggedInCustomer(registered);
  return registered;
}

/**
 * Search member by phone, memberId, or name across Lite & Pro
 */
export function lookupStoreMember(query, targetTenant = null) {
  if (!query || typeof window === 'undefined') return null;
  const q = String(query).trim().toLowerCase();
  const cleanNum = q.replace(/[^0-9]/g, '');
  const tenantKey = targetTenant || getActiveStoreTenantKey();

  try {
    // 1. Check quick customer cache
    if (cleanNum) {
      const raw = localStorage.getItem('iampos_lite_customer_' + cleanNum);
      if (raw) return JSON.parse(raw);
    }
    const rawDirect = localStorage.getItem('iampos_lite_customer_' + query.trim());
    if (rawDirect) return JSON.parse(rawDirect);

    // 2. Check Lite Members list
    const liteKey = `iampos_lite_members_${tenantKey}`;
    const rawLite = localStorage.getItem(liteKey);
    if (rawLite) {
      const list = JSON.parse(rawLite);
      const found = list.find(m =>
        (m.phone && m.phone.replace(/[^0-9]/g, '') === cleanNum) ||
        (m.memberId && m.memberId.toLowerCase() === q) ||
        (m.id && m.id.toLowerCase() === q) ||
        (m.name && m.name.toLowerCase().includes(q))
      );
      if (found) return found;
    }

    // 3. Check Pro Members list
    const rawPro = localStorage.getItem('neon_boba_members_v2');
    if (rawPro) {
      const list = JSON.parse(rawPro);
      const found = list.find(m => {
        const matchesStore = !m.storeKey || m.storeKey === tenantKey;
        const matchesId = (m.phone && m.phone.replace(/[^0-9]/g, '') === cleanNum) ||
                          (m.id && m.id.toLowerCase() === q) ||
                          (m.name && m.name.toLowerCase().includes(q));
        return matchesStore && matchesId;
      });
      if (found) {
        return {
          memberId: found.id,
          id: found.id,
          name: found.name,
          phone: found.phone !== '-' ? found.phone : '',
          avatar: found.avatar || '',
          tier: found.tier || 'Member',
          points: found.points || 0,
          stamps: found.stamps || 0,
          freeCupsEarned: found.freeCupVouchers || 0,
          provider: found.provider || 'phone',
          isRegistered: true
        };
      }
    }
  } catch (e) {
    console.warn('[CustomerAuth] lookupStoreMember error:', e);
  }
  return null;
}

// On module load: check if returning from LINE OAuth 2.1 or if active LIFF session exists
if (typeof window !== 'undefined') {
  (async () => {
    try {
      // 1. Process OAuth callback if URL has code/state
      const lineCallbackResult = await checkLineLoginCallback();
      // 2. Fetch real LINE profile via official LIFF 2.0 SDK
      const realLineUser = (await initLiffCustomerSession()) || lineCallbackResult;

      if (realLineUser) {
        const tenantKey = getActiveStoreTenantKey();
        const loyalty = resolveLoyaltyData(realLineUser.lineUserId || realLineUser.id, tenantKey);
        const resolvedName = realLineUser.name || localStorage.getItem('iampos_customer_profile_name') || 'สมาชิก LINE';
        const callbackCustomer = {
          id: realLineUser.id,
          provider: 'line',
          name: resolvedName,
          email: realLineUser.email || '',
          phone: realLineUser.phone || '',
          avatar: realLineUser.avatar || localStorage.getItem('iampos_customer_avatar') || '',
          lineUserId: realLineUser.lineUserId || realLineUser.id,
          tier: loyalty.tier || 'Member',
          points: Math.max(loyalty.points || 0, 10),
          stamps: Math.max(loyalty.stamps || 0, 1),
          tenantKey: tenantKey,
          isRegistered: true,
          loginAt: new Date().toISOString()
        };
        const fullyRegistered = registerOrUpdateStoreMember(callbackCustomer, tenantKey);
        setLoggedInCustomer(fullyRegistered);
      }
    } catch (e) {
      console.warn('[CustomerAuth] Auto-check LINE callback:', e);
    }
  })();
}

/**
 * Get currently logged-in customer profile (with tenant check)
 */
export function getLoggedInCustomer() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const cust = JSON.parse(raw);
      const currentTenant = getActiveStoreTenantKey();
      // If customer session belongs to a different store, refresh loyalty stamps for current store
      if (cust && cust.tenantKey && cust.tenantKey !== currentTenant) {
        const refreshedLoyalty = resolveLoyaltyData(cust.id || cust.phone || cust.email, currentTenant);
        cust.tenantKey = currentTenant;
        cust.stamps = Math.max(refreshedLoyalty.stamps || 0, 1);
        cust.points = Math.max(refreshedLoyalty.points || 0, 10);
        cust.tier = refreshedLoyalty.tier;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cust));
      }
      return cust;
    }
    // Fallback to Pro member session if present
    const proRaw = localStorage.getItem(PRO_MEMBER_KEY);
    if (proRaw) {
      const pro = JSON.parse(proRaw);
      return {
        id: pro.id || `cust_${pro.phone}`,
        memberId: pro.id || `MEM-PH-${String(pro.phone).slice(-4)}`,
        provider: pro.provider || 'phone',
        name: pro.name || 'ลูกค้า',
        phone: pro.phone || '',
        email: pro.email || '',
        avatar: pro.avatar || '',
        tier: pro.tier || 'Member',
        points: Math.max(pro.points || 0, 10),
        stamps: Math.max(pro.stamps || 0, 1),
        totalSpent: pro.totalSpent || 0,
        isRegistered: true,
        tenantKey: getActiveStoreTenantKey(),
        loginAt: new Date().toISOString()
      };
    }
  } catch (e) {
    console.warn('[CustomerAuth] Failed to parse session:', e);
  }
  return null;
}

/**
 * Save customer session and broadcast to all tabs
 */
export function setLoggedInCustomer(customer) {
  if (typeof window === 'undefined') return;
  try {
    if (customer) {
      const tenantKey = customer.tenantKey || getActiveStoreTenantKey();
      const registered = registerOrUpdateStoreMember(customer, tenantKey);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(registered));

      // Sync to Pro member session key
      localStorage.setItem(PRO_MEMBER_KEY, JSON.stringify({
        id: registered.memberId || registered.id,
        phone: registered.phone,
        name: registered.name,
        email: registered.email,
        avatar: registered.avatar,
        provider: registered.provider,
        tier: registered.tier || 'Member',
        points: registered.points || 10,
        stamps: registered.stamps || 1,
        tenantKey: tenantKey,
        pin: registered.pin || '1234'
      }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PRO_MEMBER_KEY);
      localStorage.removeItem('iampos_line_login_result');
      localStorage.removeItem('iampos_customer_profile_name');
      localStorage.removeItem('iampos_customer_avatar');
      try {
        sessionStorage.removeItem('iampos_auth_return_url');
        sessionStorage.removeItem('iampos_line_auth_state');
        sessionStorage.removeItem('iampos_line_auth_nonce');
      } catch {}
    }

    if (authChannel) {
      authChannel.postMessage({ type: 'CUSTOMER_AUTH_CHANGE', data: null });
    }
  } catch (e) {
    console.error('[CustomerAuth] Failed to save session:', e);
  }
}

/**
 * Logout customer
 */
export function logoutCustomer() {
  setLoggedInCustomer(null);
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PRO_MEMBER_KEY);
    localStorage.removeItem('iampos_line_login_result');
    localStorage.removeItem('iampos_customer_profile_name');
    localStorage.removeItem('iampos_customer_avatar');
    sessionStorage.removeItem('iampos_auth_return_url');
    sessionStorage.removeItem('iampos_line_auth_state');
    sessionStorage.removeItem('iampos_line_auth_nonce');
  } catch {}
}

/**
 * Subscribe to customer login / logout events
 */
export function subscribeToCustomerAuth(callback) {
  if (typeof window === 'undefined') return () => {};

  callback(getLoggedInCustomer());

  const handleMessage = (e) => {
    if (e.data && e.data.type === 'CUSTOMER_AUTH_CHANGE') {
      callback(e.data.data);
    }
  };

  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY || e.key === PRO_MEMBER_KEY) {
      callback(getLoggedInCustomer());
    }
  };

  if (authChannel) {
    authChannel.addEventListener('message', handleMessage);
  }
  window.addEventListener('storage', handleStorage);

  return () => {
    if (authChannel) {
      authChannel.removeEventListener('message', handleMessage);
    }
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * 1. Login with Phone Number (เบอร์โทรศัพท์มือถือ พร้อมการยืนยันรหัส OTP)
 */
export async function loginWithPhone({ phone, name, pin = '1234', otp = null, bypassOtp = false }) {
  const cleanPhone = String(phone || '').replace(/[^0-9]/g, '');
  if (!cleanPhone || cleanPhone.length < 9) {
    throw new Error('กรุณาระบุเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง');
  }

  const tenantKey = getActiveStoreTenantKey();
  const config = getSocialAuthConfig(tenantKey);
  // If OTP is required by config and not explicitly bypassed, verify OTP
  if (config.smsOtpEnabled && !bypassOtp) {
    if (!otp) {
      throw new Error('กรุณาระบุรหัส OTP 6 หลักที่ได้รับทาง SMS');
    }
    await verifyPhoneOtpApi(cleanPhone, otp);
  }

  const loyalty = resolveLoyaltyData(cleanPhone, tenantKey);
  const resolvedName = (name && name.trim()) || loyalty.name || `ลูกค้า ${cleanPhone.slice(-4)}`;

  const customerProfile = {
    id: `cust_phone_${cleanPhone}`,
    provider: 'phone',
    name: resolvedName,
    phone: cleanPhone,
    email: loyalty.email || `${cleanPhone}@iampos.customer`,
    avatar: '',
    tier: loyalty.tier,
    points: loyalty.points,
    stamps: loyalty.stamps,
    tenantKey: tenantKey,
    pin: pin || '1234',
    loginAt: new Date().toISOString()
  };

  setLoggedInCustomer(customerProfile);
  return customerProfile;
}

/**
 * 2. Login with Google (Official Google Identity Services & Firebase Auth API)
 */
export async function loginWithGoogle(fallbackProfile = null) {
  const tenantKey = getActiveStoreTenantKey();

  if (fallbackProfile && fallbackProfile.name) {
    const cleanPhone = fallbackProfile.phone || '';
    const loyalty = resolveLoyaltyData(cleanPhone || fallbackProfile.id, tenantKey);
    const customer = {
      id: fallbackProfile.id || `cust_google_${Date.now()}`,
      provider: 'google',
      name: fallbackProfile.name,
      email: fallbackProfile.email || 'customer@gmail.com',
      phone: cleanPhone || '',
      avatar: fallbackProfile.avatar || '',
      tier: loyalty.tier || 'Member',
      points: loyalty.points || 0,
      stamps: loyalty.stamps || 0,
      tenantKey: tenantKey,
      loginAt: new Date().toISOString()
    };
    setLoggedInCustomer(customer);
    return customer;
  }

  // Execute official Google Login API
  const apiUser = await executeGoogleLoginApi();
  const identifier = apiUser.id || apiUser.email || apiUser.phone;
  const loyalty = resolveLoyaltyData(identifier, tenantKey);

  const customer = {
    id: apiUser.id,
    provider: 'google',
    name: apiUser.name || 'Google User',
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    avatar: apiUser.avatar || '', // Real Google photo
    tier: loyalty.tier || 'Member',
    points: loyalty.points || 0,
    stamps: loyalty.stamps || 0,
    tenantKey: tenantKey,
    loginAt: new Date().toISOString()
  };

  setLoggedInCustomer(customer);
  return customer;
}

/**
 * 3. Login with Facebook (Official Facebook JavaScript SDK & Graph API)
 */
export async function loginWithFacebook(fallbackProfile = null) {
  const tenantKey = getActiveStoreTenantKey();

  if (fallbackProfile && fallbackProfile.name) {
    const cleanPhone = fallbackProfile.phone || '';
    const loyalty = resolveLoyaltyData(cleanPhone || fallbackProfile.id, tenantKey);
    const customer = {
      id: fallbackProfile.id || `cust_fb_${Date.now()}`,
      provider: 'facebook',
      name: fallbackProfile.name,
      email: fallbackProfile.email || 'customer@facebook.com',
      phone: cleanPhone || '',
      avatar: fallbackProfile.avatar || '',
      tier: loyalty.tier || 'Member',
      points: loyalty.points || 0,
      stamps: loyalty.stamps || 0,
      tenantKey: tenantKey,
      loginAt: new Date().toISOString()
    };
    setLoggedInCustomer(customer);
    return customer;
  }

  // Execute official Facebook Login API
  const apiUser = await executeFacebookLoginApi();
  const identifier = apiUser.id || apiUser.email || apiUser.phone;
  const loyalty = resolveLoyaltyData(identifier, tenantKey);

  const customer = {
    id: apiUser.id,
    provider: 'facebook',
    name: apiUser.name || 'Facebook User',
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    avatar: apiUser.avatar || '', // Real Facebook photo
    tier: loyalty.tier || 'Member',
    points: loyalty.points || 0,
    stamps: loyalty.stamps || 0,
    tenantKey: tenantKey,
    loginAt: new Date().toISOString()
  };

  setLoggedInCustomer(customer);
  return customer;
}

/**
 * 4. Login with LINE (Official LINE LIFF 2.0 SDK & LINE OAuth 2.1 API)
 */
export async function loginWithLine(fallbackProfile = null) {
  const tenantKey = getActiveStoreTenantKey();

  if (fallbackProfile && fallbackProfile.name) {
    const cleanPhone = fallbackProfile.phone || '';
    const loyalty = resolveLoyaltyData(cleanPhone || fallbackProfile.id, tenantKey);
    const customer = {
      id: fallbackProfile.id || `cust_line_${Date.now()}`,
      provider: 'line',
      name: fallbackProfile.name,
      email: fallbackProfile.email || 'customer@line.me',
      phone: cleanPhone || '',
      avatar: fallbackProfile.avatar || '',
      tier: loyalty.tier || 'Member',
      points: loyalty.points || 0,
      stamps: loyalty.stamps || 0,
      tenantKey: tenantKey,
      loginAt: new Date().toISOString()
    };
    setLoggedInCustomer(customer);
    return customer;
  }

  // Execute official LINE Login API (LIFF SDK with real user profile)
  const apiUser = await executeLineLoginApi();
  if (!apiUser) {
    // Redirect flow started or awaiting callback
    return null;
  }

  const identifier = apiUser.lineUserId || apiUser.id;
  const loyalty = resolveLoyaltyData(identifier, tenantKey);

  const resolvedLineName = apiUser.name && !apiUser.name.startsWith('ลูกค้า LINE')
    ? apiUser.name
    : (localStorage.getItem('iampos_customer_profile_name') || apiUser.name || 'สมาชิก LINE');

  const customer = {
    id: apiUser.id,
    provider: 'line',
    name: resolvedLineName, // Real LINE display name or saved preferred name
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    avatar: apiUser.avatar || localStorage.getItem('iampos_customer_avatar') || '', // Real LINE avatar
    lineUserId: apiUser.lineUserId || apiUser.id,
    tier: loyalty.tier || 'Member',
    points: Math.max(loyalty.points || 0, 10),
    stamps: Math.max(loyalty.stamps || 0, 1),
    tenantKey: tenantKey,
    loginAt: new Date().toISOString()
  };

  setLoggedInCustomer(customer);
  return customer;
}
