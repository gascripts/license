/**
 * ============================================================================
 * IAM POS LITE - GOOGLE APPS SCRIPT CONNECTOR & OFFLINE ENGINE
 * ============================================================================
 * ให้บริการเชื่อมต่อ Google Apps Script Database, Google Drive และระบบ Offline-First
 * รองรับการอัปโหลดรูปภาพสินค้า/ใบเสร็จเข้า Drive, CRUD เมนู, และ Broadcast จอลูกค้า
 */

const STORAGE_KEYS = {
  GAS_URL: 'iampos_lite_gas_url',
  STORE_KEY: 'iampos_lite_store_key',
  STORE_NAME: 'iampos_lite_store_name',
  SPREADSHEET_ID: 'iampos_lite_spreadsheet_id',
  DRIVE_IMAGE_FOLDER_ID: 'iampos_lite_drive_image_folder_id',
  DRIVE_RECEIPT_FOLDER_ID: 'iampos_lite_drive_receipt_folder_id',
  OFFLINE_QUEUE: 'iampos_lite_offline_orders_v1',
  LOCAL_HISTORY: 'iampos_lite_recent_history_v1',
  CACHED_MENU: 'iampos_lite_cached_menu_v1',
  DEVICE_ID: 'iampos_lite_device_id',
  LIVE_CART_STATE: 'iampos_lite_live_cart_state',
  CUSTOMER_ORDERS: 'iampos_lite_customer_orders_v1'
};

// เครื่องดื่มเริ่มต้นกรณีออฟไลน์ตั้งแต่เปิดโปรแกรมครั้งแรก
export const DEFAULT_LITE_MENU = [
  { id: 'm1', name: 'ชาไทยต้นตำรับ (Original Thai Tea)', nameEn: 'Thai Tea', category: 'milktea', priceS: 25, price: 35, priceL: 45, badge: 'ขายดี', imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm2', name: 'ชานมไต้หวันไข่มุก (Taiwan Milk Tea)', nameEn: 'Taiwan Milk Tea', category: 'milktea', priceS: 30, price: 40, priceL: 50, badge: 'ยอดนิยม', imageUrl: 'https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm3', name: 'ชาเขียวนมมัทฉะ (Matcha Green Tea)', nameEn: 'Matcha Latte', category: 'milktea', priceS: 35, price: 45, priceL: 55, badge: 'แนะนำ', imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm4', name: 'ชาไทยโกโก้ทูโทน (Thai Tea Cocoa)', nameEn: 'Thai Tea Cocoa', category: 'milktea', priceS: 35, price: 45, priceL: 55, badge: '', imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm5', name: 'อเมริกาโน่เย็น (Iced Americano)', nameEn: 'Iced Americano', category: 'coffee', priceS: 30, price: 40, priceL: 50, badge: 'คั่วกลาง', imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm6', name: 'เอสเพรสโซ่เย็น (Iced Espresso)', nameEn: 'Iced Espresso', category: 'coffee', priceS: 35, price: 45, priceL: 55, badge: 'เข้มข้น', imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm7', name: 'ลาเต้เย็นคั่วหอม (Iced Latte)', nameEn: 'Iced Latte', category: 'coffee', priceS: 40, price: 50, priceL: 60, badge: '', imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm8', name: 'ชาพีชน้ำผึ้งมะนาว (Peach Honey Lemon)', nameEn: 'Peach Honey Lemon Tea', category: 'fruittea', priceS: 35, price: 45, priceL: 55, badge: 'สดชื่น', imageUrl: 'https://images.unsplash.com/photo-1556881286-fc6915169721?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm9', name: 'ชาลิ้นจี่ทับทิมโซดา (Lychee Ruby Soda)', nameEn: 'Lychee Soda', category: 'soda', priceS: 30, price: 40, priceL: 50, badge: 'ซ่าสดชื่น', imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm10', name: 'โกโก้เข้มข้นพรีเมียม (Dark Cocoa)', nameEn: 'Dark Cocoa', category: 'cocoa', priceS: 35, price: 45, priceL: 55, badge: 'ริชช็อค', imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=300&auto=format&fit=crop', isActive: true, allowSizes: true, allowSweetness: true, allowIce: true, allowToppings: true },
  { id: 'm11', name: 'ครัวซองต์เนยสดฝรั่งเศส (Butter Croissant)', nameEn: 'Butter Croissant', category: 'bakery', price: 65, badge: 'อบสดใหม่', imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300&auto=format&fit=crop', isActive: true, allowSizes: false, allowSweetness: false, allowIce: false, allowToppings: false }
];

export const TOPPINGS_LITE = [
  { id: 't1', name: 'ไข่มุกบราวน์ชูการ์', price: 5, isActive: true },
  { id: 't2', name: 'บุกคริสตัลบราวน์', price: 10, isActive: true },
  { id: 't3', name: 'พุดดิ้งไข่คัสตาร์ด', price: 10, isActive: true },
  { id: 't4', name: 'วิปชีสนุ่ม', price: 15, isActive: true }
];

export function getToppingsLite() {
  try {
    const raw = localStorage.getItem('iampos_lite_toppings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return TOPPINGS_LITE;
}

export function saveToppingsLite(toppings) {
  try {
    localStorage.setItem('iampos_lite_toppings', JSON.stringify(toppings));
  } catch {}
  return toppings;
}

// รายชื่อธนาคารหลักในประเทศไทย
export const THAI_BANKS = [
  { id: 'kbank', name: 'ธนาคารกสิกรไทย (KBANK)', color: '#138f2d' },
  { id: 'scb', name: 'ธนาคารไทยพาณิชย์ (SCB)', color: '#4e2e7f' },
  { id: 'bbl', name: 'ธนาคารกรุงเทพ (BBL)', color: '#1e3799' },
  { id: 'ktb', name: 'ธนาคารกรุงไทย (KTB)', color: '#00a4e4' },
  { id: 'bay', name: 'ธนาคารกรุงศรีอยุธยา (BAY)', color: '#fec43b' },
  { id: 'ttb', name: 'ธนาคารทหารไทยธนชาต (TTB)', color: '#002d62' },
  { id: 'gsb', name: 'ธนาคารออมสิน (GSB)', color: '#eb1985' },
  { id: 'baac', name: 'ธนาคารเพื่อการเกษตรฯ (ธ.ก.ส.)', color: '#006738' },
  { id: 'promptpay', name: 'พร้อมเพย์ (PromptPay)', color: '#003366' },
  { id: 'other', name: 'ธนาคารอื่นๆ', color: '#64748b' }
];

// ข้อมูลบัญชีธนาคารและการโอนเงิน / พร้อมเพย์
export function getPaymentConfigLite() {
  try {
    const raw = localStorage.getItem('iampos_lite_payment_config');
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    promptPayPhone: localStorage.getItem('iampos_lite_promptpay') || '0812345678',
    bankName: localStorage.getItem('iampos_lite_bank_name') || 'ธนาคารกสิกรไทย (KBANK)',
    bankAccountNo: localStorage.getItem('iampos_lite_bank_account_no') || '123-4-56789-0',
    accountName: localStorage.getItem('iampos_lite_bank_account_name') || 'ร้าน IAM POS Cafe',
    qrImageUrl: localStorage.getItem('iampos_lite_qr_image') || '',
    paymentNote: localStorage.getItem('iampos_lite_payment_note') || 'โอนเงินแล้วกรุณาแนบสลิปด้านล่างเพื่อยืนยันออเดอร์'
  };
}

export function savePaymentConfigLite(config) {
  try {
    localStorage.setItem('iampos_lite_payment_config', JSON.stringify(config));
    if (config.promptPayPhone) localStorage.setItem('iampos_lite_promptpay', config.promptPayPhone);
    if (config.bankName) localStorage.setItem('iampos_lite_bank_name', config.bankName);
    if (config.bankAccountNo) localStorage.setItem('iampos_lite_bank_account_no', config.bankAccountNo);
    if (config.accountName) localStorage.setItem('iampos_lite_bank_account_name', config.accountName);
    if (config.qrImageUrl !== undefined) localStorage.setItem('iampos_lite_qr_image', config.qrImageUrl);
    if (config.paymentNote !== undefined) localStorage.setItem('iampos_lite_payment_note', config.paymentNote);
  } catch (e) {
    console.error('savePaymentConfigLite error:', e);
  }
  return config;
}

// BroadcastChannel สำหรับซิงค์จอแคชเชียร์ -> จอลูกค้า แบบ Real-time
let customerChannel = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    customerChannel = new BroadcastChannel('iampos_lite_customer_channel');
  }
} catch (e) {
  console.warn('BroadcastChannel not supported:', e);
}

// ส่งสถานะตะกร้าสดไปยังจอลูกค้า
export function broadcastLiveCartToCustomer(cartState) {
  try {
    localStorage.setItem(STORAGE_KEYS.LIVE_CART_STATE, JSON.stringify(cartState));
    if (customerChannel) {
      customerChannel.postMessage({ type: 'CART_UPDATE', data: cartState });
    }
  } catch (e) {
    console.error('Failed to broadcast cart state', e);
  }
}

// ฟังการอัปเดตจากจอแคชเชียร์สำหรับจอลูกค้า
export function subscribeToLiveCart(callback) {
  // ดึงค่าปัจจุบันทันที
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LIVE_CART_STATE);
    if (raw) callback(JSON.parse(raw));
  } catch (e) {}

  const handleMessage = (event) => {
    if (event.data && event.data.type === 'CART_UPDATE') {
      callback(event.data.data);
    }
  };

  const handleStorageChange = (e) => {
    if (e.key === STORAGE_KEYS.LIVE_CART_STATE && e.newValue) {
      try {
        callback(JSON.parse(e.newValue));
      } catch (err) {}
    }
  };

  if (customerChannel) {
    customerChannel.addEventListener('message', handleMessage);
  }
  window.addEventListener('storage', handleStorageChange);

  return () => {
    if (customerChannel) {
      customerChannel.removeEventListener('message', handleMessage);
    }
    window.removeEventListener('storage', handleStorageChange);
  };
}

// Device ID
export function getOrCreateDeviceId() {
  let id = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
  if (!id) {
    id = 'LITE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    localStorage.setItem(STORAGE_KEYS.DEVICE_ID, id);
  }
  return id;
}

// Get / Set Configurations
export function getGasUrl() {
  return localStorage.getItem(STORAGE_KEYS.GAS_URL) || '';
}

export function setGasUrl(url) {
  if (!url) {
    localStorage.removeItem(STORAGE_KEYS.GAS_URL);
  } else {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, url.trim());
  }
}

export function getStoreKey() {
  return localStorage.getItem(STORAGE_KEYS.STORE_KEY) || 'LITE-DEMO-001';
}

export function setStoreKey(key) {
  localStorage.setItem(STORAGE_KEYS.STORE_KEY, (key || 'LITE-DEMO-001').trim());
}

export function getStoreName() {
  return localStorage.getItem(STORAGE_KEYS.STORE_NAME) || 'IAM POS Cafe (Lite)';
}

export function setStoreName(name) {
  localStorage.setItem(STORAGE_KEYS.STORE_NAME, (name || 'IAM POS Cafe (Lite)').trim());
}

export function getSpreadsheetId() {
  return localStorage.getItem(STORAGE_KEYS.SPREADSHEET_ID) || '';
}

export function setSpreadsheetId(id) {
  if (!id) {
    localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_ID);
  } else {
    localStorage.setItem(STORAGE_KEYS.SPREADSHEET_ID, id.trim());
  }
}

export function getDriveImageFolderId() {
  return localStorage.getItem(STORAGE_KEYS.DRIVE_IMAGE_FOLDER_ID) || '';
}

export function setDriveImageFolderId(id) {
  if (!id) {
    localStorage.removeItem(STORAGE_KEYS.DRIVE_IMAGE_FOLDER_ID);
  } else {
    localStorage.setItem(STORAGE_KEYS.DRIVE_IMAGE_FOLDER_ID, id.trim());
  }
}

export function getDriveReceiptFolderId() {
  return localStorage.getItem(STORAGE_KEYS.DRIVE_RECEIPT_FOLDER_ID) || '';
}

export function setDriveReceiptFolderId(id) {
  if (!id) {
    localStorage.removeItem(STORAGE_KEYS.DRIVE_RECEIPT_FOLDER_ID);
  } else {
    localStorage.setItem(STORAGE_KEYS.DRIVE_RECEIPT_FOLDER_ID, id.trim());
  }
}

export function isOnline() {
  return typeof navigator !== 'undefined' && navigator.onLine;
}

/**
 * ทดสอบเชื่อมต่อ Google Apps Script Web App
 */
export async function testGasConnection(targetUrl, targetSpreadsheetId) {
  const url = (targetUrl || getGasUrl()).trim();
  if (!url) {
    return { success: false, message: 'กรุณาระบุ URL ของ Google Apps Script Web App' };
  }

  const ssId = targetSpreadsheetId !== undefined ? targetSpreadsheetId : getSpreadsheetId();

  try {
    let pingUrl = url.includes('?') ? `${url}&action=ping` : `${url}?action=ping`;
    if (ssId) pingUrl += `&spreadsheetId=${encodeURIComponent(ssId)}`;

    const response = await fetch(pingUrl, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) {
      return { success: false, message: `HTTP Error: ${response.status} ${response.statusText}` };
    }

    const data = await response.json();
    if (data.status === 'success') {
      return {
        success: true,
        message: data.message || 'เชื่อมต่อสำเร็จ',
        spreadsheetName: data.spreadsheetName,
        spreadsheetId: data.spreadsheetId
      };
    } else {
      return { success: false, message: data.error || 'ไม่สามารถติดต่อฐานข้อมูลได้' };
    }
  } catch (err) {
    return {
      success: false,
      message: `ไม่สามารถเชื่อมต่อได้: ${err.message || 'ตรวจดูสิทธิ์ Web App (ต้องตั้งเป็น Anyone)'}`
    };
  }
}

/**
 * ตรวจสอบความถูกต้องของ Google Drive Folder ID
 */
export async function verifyDriveFolder(folderId) {
  const url = getGasUrl();
  if (!url || !isOnline()) {
    return { success: false, message: 'ออฟไลน์ หรือยังไม่ได้ตั้งค่า Google Script URL' };
  }

  try {
    const fetchUrl = `${url}${url.includes('?') ? '&' : '?'}action=checkDriveFolder&folderId=${encodeURIComponent(folderId)}`;
    const res = await fetch(fetchUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        return { success: true, folderName: data.folderName, folderUrl: data.folderUrl };
      }
      return { success: false, message: data.message };
    }
    return { success: false, message: 'ไม่สามารถติดต่อ Google Apps Script ได้' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

/**
 * อัปโหลดรูปภาพไปยัง Google Drive ผ่าน Apps Script
 * รับไฟล์จาก input[type=file] หรือ DataUrl
 */
export async function uploadImageToDrive(fileOrDataUrl, customFileName) {
  const url = getGasUrl();
  const folderId = getDriveImageFolderId();

  if (!url) {
    return { success: false, message: 'กรุณาตั้งค่า Google Apps Script Web App URL ก่อนอัปโหลด' };
  }
  if (!folderId) {
    return { success: false, message: 'กรุณาระบุ Google Drive Image Folder ID ในหน้าตั้งค่า' };
  }
  if (!isOnline()) {
    return { success: false, message: 'ไม่สามารถอัปโหลดได้ขณะออฟไลน์' };
  }

  try {
    let base64Data = '';
    let fileName = customFileName || `drink_${Date.now()}.jpg`;
    let mimeType = 'image/jpeg';

    if (typeof fileOrDataUrl === 'string') {
      base64Data = fileOrDataUrl;
    } else if (fileOrDataUrl instanceof File) {
      fileName = customFileName || fileOrDataUrl.name;
      mimeType = fileOrDataUrl.type || 'image/jpeg';
      base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(fileOrDataUrl);
      });
    }

    const payload = {
      action: 'uploadImageToDrive',
      folderId: folderId,
      base64Data: base64Data,
      fileName: fileName,
      mimeType: mimeType
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      if (data.status === 'success') {
        return {
          success: true,
          imageUrl: data.imageUrl, // Direct preview URL
          fileId: data.fileId,
          fileUrl: data.fileUrl,
          message: data.message
        };
      } else {
        return { success: false, message: data.message };
      }
    }
    return { success: false, message: 'การตอบกลับจากเซิร์ฟเวอร์ผิดพลาด' };
  } catch (err) {
    return { success: false, message: 'ข้อผิดพลาดในการอัปโหลด: ' + err.message };
  }
}

/**
 * ดึงรายการเมนูจาก Google Sheets (ถ้าออฟไลน์จะดึงจาก Cache หรือ Default)
 */
export async function fetchMenuItems() {
  const url = getGasUrl();
  const cached = localStorage.getItem(STORAGE_KEYS.CACHED_MENU);
  let localItems = cached ? JSON.parse(cached) : DEFAULT_LITE_MENU;

  if (!url || !isOnline()) {
    return { items: localItems, source: 'cache' };
  }

  const ssId = getSpreadsheetId();

  try {
    let fetchUrl = url.includes('?') ? `${url}&action=getMenu` : `${url}?action=getMenu`;
    if (ssId) fetchUrl += `&spreadsheetId=${encodeURIComponent(ssId)}`;

    const res = await fetch(fetchUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success' && Array.isArray(data.menu) && data.menu.length > 0) {
        localStorage.setItem(STORAGE_KEYS.CACHED_MENU, JSON.stringify(data.menu));
        return { items: data.menu, source: 'google_sheets' };
      }
    }
  } catch (err) {
    console.warn('[IAM POS Lite] Using cached menu due to fetch error:', err);
  }

  return { items: localItems, source: 'cache' };
}

/**
 * เพิ่มหรือแก้ไขรายการเมนู (Add / Edit Menu Item)
 */
export async function saveMenuItem(item) {
  // บันทึกลงแคชในเครื่องก่อนทันที
  let currentMenu = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CACHED_MENU);
    currentMenu = raw ? JSON.parse(raw) : [...DEFAULT_LITE_MENU];
  } catch (e) {
    currentMenu = [...DEFAULT_LITE_MENU];
  }

  const existingIdx = currentMenu.findIndex((m) => m.id === item.id);
  if (existingIdx >= 0) {
    currentMenu[existingIdx] = { ...currentMenu[existingIdx], ...item };
  } else {
    currentMenu.push(item);
  }
  localStorage.setItem(STORAGE_KEYS.CACHED_MENU, JSON.stringify(currentMenu));

  const url = getGasUrl();
  if (!url || !isOnline()) {
    return { success: true, item: item, message: 'บันทึกลงเครื่องเรียบร้อย (ออฟไลน์)' };
  }

  const ssId = getSpreadsheetId();

  try {
    const payload = {
      action: 'saveMenuItem',
      item: item,
      spreadsheetId: ssId
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        return { success: true, item: data.item || item, message: 'บันทึกขึ้น Google Sheets สำเร็จ' };
      }
    }
    return { success: false, message: 'ไม่สามารถบันทึกขึ้นชีตได้' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

/**
 * ลบรายการเมนู (Delete Menu Item)
 */
export async function deleteMenuItem(itemId) {
  // ลบจากแคชในเครื่องทันที
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CACHED_MENU);
    if (raw) {
      let currentMenu = JSON.parse(raw);
      currentMenu = currentMenu.filter((m) => m.id !== itemId);
      localStorage.setItem(STORAGE_KEYS.CACHED_MENU, JSON.stringify(currentMenu));
    }
  } catch (e) {}

  const url = getGasUrl();
  if (!url || !isOnline()) {
    return { success: true, message: 'ลบออกจากเครื่องเรียบร้อย' };
  }

  const ssId = getSpreadsheetId();

  try {
    const payload = {
      action: 'deleteMenuItem',
      itemId: itemId,
      spreadsheetId: ssId
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        return { success: true, message: 'ลบจาก Google Sheets เรียบร้อย' };
      }
    }
    return { success: false, message: 'ลบไม่สำเร็จ' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

/**
 * ดึงสรุปยอดขายรายเดือนจาก Google Sheets
 */
export async function fetchMonthlySummary() {
  const url = getGasUrl();
  if (!url || !isOnline()) {
    return { success: false, summaries: [], message: 'ออฟไลน์ หรือยังไม่ได้ตั้งค่า Google Script' };
  }

  const ssId = getSpreadsheetId();

  try {
    let fetchUrl = url.includes('?') ? `${url}&action=getSummary` : `${url}?action=getSummary`;
    if (ssId) fetchUrl += `&spreadsheetId=${encodeURIComponent(ssId)}`;

    const res = await fetch(fetchUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        return { success: true, summaries: data.summaries || [] };
      }
    }
    return { success: false, message: 'ไม่สามารถโหลดข้อมูลสรุปได้' };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * ดึงรายการออเดอร์ของเดือนที่ระบุ (For Owner Orders Management)
 */
export async function fetchOrdersByMonth(monthKey) {
  const url = getGasUrl();
  if (!url || !isOnline()) {
    return { success: false, orders: [], message: 'ออฟไลน์' };
  }

  const ssId = getSpreadsheetId();

  try {
    let fetchUrl = `${url}${url.includes('?') ? '&' : '?'}action=getOrders`;
    if (monthKey) fetchUrl += `&monthKey=${encodeURIComponent(monthKey)}`;
    if (ssId) fetchUrl += `&spreadsheetId=${encodeURIComponent(ssId)}`;

    const res = await fetch(fetchUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        return { success: true, orders: data.orders || [], sheet: data.sheet };
      }
    }
    return { success: false, orders: [] };
  } catch (e) {
    return { success: false, message: e.message, orders: [] };
  }
}

/**
 * ค้นหาประวัติสะสมแต้มของลูกค้าจากเบอร์โทร
 */
export async function fetchCustomerStamps(phone) {
  if (!phone || !phone.trim()) return null;
  const cleanPhone = phone.trim();

  // 1. Check local customer cache and store member registry first
  try {
    const rawDirect = localStorage.getItem('iampos_lite_customer_' + cleanPhone);
    if (rawDirect) return JSON.parse(rawDirect);

    const cleanNum = cleanPhone.replace(/[^0-9]/g, '');
    if (cleanNum) {
      const rawNum = localStorage.getItem('iampos_lite_customer_' + cleanNum);
      if (rawNum) return JSON.parse(rawNum);
    }
  } catch {}

  const url = getGasUrl();

  if (!url || !isOnline()) {
    const cachedStamps = JSON.parse(localStorage.getItem('iampos_lite_customer_' + cleanPhone) || 'null');
    return cachedStamps;
  }

  const ssId = getSpreadsheetId();

  try {
    let fetchUrl = `${url}${url.includes('?') ? '&' : '?'}action=getStamps&phone=${encodeURIComponent(cleanPhone)}`;
    if (ssId) fetchUrl += `&spreadsheetId=${encodeURIComponent(ssId)}`;

    const res = await fetch(fetchUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success' && data.customer) {
        localStorage.setItem('iampos_lite_customer_' + cleanPhone, JSON.stringify(data.customer));
        return data.customer;
      }
    }
  } catch (err) {
    console.warn('[IAM POS Lite] Stamp lookup offline fallback');
  }
  return null;
}

/**
 * ดึงรายชื่อลูกค้าทั้งหมด (For Owner Portal)
 */
export async function fetchAllCustomers() {
  const url = getGasUrl();
  if (!url || !isOnline()) return [];

  const ssId = getSpreadsheetId();

  try {
    let fetchUrl = `${url}${url.includes('?') ? '&' : '?'}action=getAllCustomers`;
    if (ssId) fetchUrl += `&spreadsheetId=${encodeURIComponent(ssId)}`;

    const res = await fetch(fetchUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') return data.customers || [];
    }
  } catch (e) {}
  return [];
}

/**
 * ดึงรายการออเดอร์ที่ค้างซิงค์ออฟไลน์
 */
export function getOfflineOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * ดึงประวัติการขายล่าสุดที่เก็บบนเครื่อง (Local History)
 */
export function getLocalHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addToLocalHistory(order) {
  try {
    let history = getLocalHistory();
    history.unshift(order);
    if (history.length > 150) history = history.slice(0, 150);
    localStorage.setItem(STORAGE_KEYS.LOCAL_HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save local history', e);
  }
}

/**
 * บันทึกออเดอร์ (ยิงขึ้น Google Apps Script หรือเก็บ Offline Queue)
 */
export async function saveOrder(orderInput) {
  const deviceId = getOrCreateDeviceId();
  const storeKey = getStoreKey();
  const timestamp = new Date().toISOString();
  const orderNo = orderInput.orderNo || `LITE-${Date.now().toString().slice(-6)}`;
  const receiptFolderId = getDriveReceiptFolderId();
  const spreadsheetId = getSpreadsheetId();

  const order = {
    ...orderInput,
    orderNo,
    storeKey,
    deviceId,
    timestamp
  };

  const url = getGasUrl();
  const online = isOnline();

  // กรณีไม่มีเน็ต หรือไม่มี URL -> บันทึกเข้าคิวออฟไลน์ทันที
  if (!online || !url) {
    queueOfflineOrder(order);
    addToLocalHistory({ ...order, syncStatus: 'offline_pending' });
    return {
      status: 'offline_saved',
      orderNo: order.orderNo,
      message: 'บันทึกในเครื่องเรียบร้อย (รอซิงค์เมื่อเชื่อมต่อเน็ต)'
    };
  }

  // ส่งขึ้น Google Apps Script แบบ Direct POST
  try {
    const payload = {
      action: 'saveOrder',
      order: order,
      receiptFolderId: receiptFolderId,
      spreadsheetId: spreadsheetId
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      if (data.status === 'success') {
        addToLocalHistory({
          ...order,
          syncStatus: 'synced',
          sheet: data.sheet,
          receiptDriveUrl: data.receiptDriveUrl
        });
        return {
          status: 'success',
          orderNo: order.orderNo,
          sheet: data.sheet,
          receiptDriveUrl: data.receiptDriveUrl,
          message: 'บันทึกและซิงค์ขึ้น Google Sheets เรียบร้อย'
        };
      }
    }

    queueOfflineOrder(order);
    addToLocalHistory({ ...order, syncStatus: 'offline_pending' });
    return {
      status: 'offline_saved',
      orderNo: order.orderNo,
      message: 'เครือข่ายขัดข้อง บันทึกลงเครื่องรอซิงค์อัตโนมัติ'
    };
  } catch (err) {
    console.warn('[IAM POS Lite] POST to GAS failed, fallback to offline queue:', err);
    queueOfflineOrder(order);
    addToLocalHistory({ ...order, syncStatus: 'offline_pending' });
    return {
      status: 'offline_saved',
      orderNo: order.orderNo,
      message: 'ออฟไลน์: บันทึกเข้าคิวรอซิงค์เรียบร้อย'
    };
  }
}

function queueOfflineOrder(order) {
  const queue = getOfflineOrders();
  const existing = queue.find((o) => o.orderNo === order.orderNo);
  if (!existing) {
    queue.push(order);
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
  }
}

/**
 * สั่งซิงค์ออเดอร์ที่ค้างในคิวออฟไลน์ทั้งหมดขึ้น Google Sheets (Batch Sync)
 */
export async function syncOfflineQueue() {
  const queue = getOfflineOrders();
  if (queue.length === 0) {
    return { success: true, count: 0, message: 'ไม่มีออเดอร์ค้างซิงค์' };
  }

  const url = getGasUrl();
  if (!url) {
    return { success: false, message: 'ยังไม่ได้ตั้งค่า Google Apps Script Web App URL' };
  }

  if (!isOnline()) {
    return { success: false, message: 'ยังไม่มีการเชื่อมต่ออินเทอร์เน็ต' };
  }

  const ssId = getSpreadsheetId();
  const receiptFolderId = getDriveReceiptFolderId();

  try {
    const payload = {
      action: 'syncBatchOrders',
      orders: queue,
      receiptFolderId: receiptFolderId,
      spreadsheetId: ssId
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      if (data.status === 'success') {
        const syncedOrderNos = new Set(data.syncedOrderNos || []);
        const remaining = queue.filter((o) => !syncedOrderNos.has(o.orderNo));
        localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(remaining));

        let history = getLocalHistory();
        history = history.map((item) => {
          if (syncedOrderNos.has(item.orderNo)) {
            return { ...item, syncStatus: 'synced' };
          }
          return item;
        });
        localStorage.setItem(STORAGE_KEYS.LOCAL_HISTORY, JSON.stringify(history));

        return {
          success: true,
          count: syncedOrderNos.size,
          remaining: remaining.length,
          message: `ซิงค์สำเร็จ ${syncedOrderNos.size} รายการ`
        };
      }
    }

    return { success: false, message: 'เซิร์ฟเวอร์ตอบกลับไม่สมบูรณ์' };
  } catch (err) {
    return { success: false, message: 'ข้อผิดพลาดขณะซิงค์: ' + err.message };
  }
}

/**
 * ลงทะเบียน Event Listener เมื่อเน็ตหลุด / เน็ตกลับมา
 */
export function setupNetworkListeners(callback) {
  const handleOnline = () => {
    callback({ online: true });
    syncOfflineQueue().then((res) => {
      if (res.success && res.count > 0) {
        callback({ online: true, synced: res.count });
      }
    });
  };

  const handleOffline = () => {
    callback({ online: false });
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

/**
 * ============================================================================
 * ระบบจัดการออเดอร์สั่งเองจากลูกค้า (Customer Self-Order Engine)
 * ============================================================================
 */

export function getCustomerOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMER_ORDERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomerOrdersList(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_ORDERS, JSON.stringify(list));
    if (customerChannel) {
      customerChannel.postMessage({ type: 'CUSTOMER_ORDERS_UPDATE', data: list });
    }
  } catch (e) {
    console.error('Failed to save customer orders list', e);
  }
}

export function submitCustomerSelfOrder(orderInput) {
  const currentOrders = getCustomerOrders();
  const queueNo = currentOrders.length + 1;
  const newOrder = {
    orderId: `Q-${String(queueNo).padStart(3, '0')}-${Date.now().toString().slice(-4)}`,
    queueNumber: queueNo,
    customerName: (orderInput.customerName || 'ลูกค้า').trim(),
    customerPhone: (orderInput.customerPhone || '').trim(),
    tableNo: (orderInput.tableNo || '').trim(),
    orderType: orderInput.orderType || 'takeaway', // 'dine_in' | 'takeaway'
    slipImage: orderInput.slipImage || '',
    slipVerified: false,
    items: orderInput.items || [],
    totalCups: orderInput.totalCups || 0,
    totalPrice: orderInput.totalPrice || 0,
    status: 'pending', // 'pending' | 'brewing' | 'ready' | 'completed' | 'cancelled'
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const updated = [newOrder, ...currentOrders];
  saveCustomerOrdersList(updated);
  return newOrder;
}

export function updateCustomerOrderStatus(orderId, newStatus, extraProps = {}) {
  const currentOrders = getCustomerOrders();
  let updatedOrder = null;
  const updatedList = currentOrders.map((o) => {
    if (o.orderId === orderId) {
      updatedOrder = { ...o, status: newStatus || o.status, ...extraProps, updatedAt: new Date().toISOString() };
      return updatedOrder;
    }
    return o;
  });

  saveCustomerOrdersList(updatedList);
  return { success: !!updatedOrder, order: updatedOrder };
}

export function deleteCustomerOrder(orderId) {
  const currentOrders = getCustomerOrders();
  const updatedList = currentOrders.filter((o) => o.orderId !== orderId);
  saveCustomerOrdersList(updatedList);
  return { success: true };
}

export function clearAllCustomerOrders() {
  saveCustomerOrdersList([]);
  return { success: true };
}

export function subscribeToCustomerOrders(callback) {
  try {
    const initial = getCustomerOrders();
    callback(initial);
  } catch (e) {}

  const handleMessage = (event) => {
    if (event.data && event.data.type === 'CUSTOMER_ORDERS_UPDATE') {
      callback(event.data.data);
    }
  };

  const handleStorage = (e) => {
    if (e.key === STORAGE_KEYS.CUSTOMER_ORDERS && e.newValue) {
      try {
        callback(JSON.parse(e.newValue));
      } catch (err) {}
    }
  };

  if (customerChannel) {
    customerChannel.addEventListener('message', handleMessage);
  }
  window.addEventListener('storage', handleStorage);

  return () => {
    if (customerChannel) {
      customerChannel.removeEventListener('message', handleMessage);
    }
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * Daily Queue Manager for Lite
 * Automatically resets queue count on a new calendar day
 */
export function getNextDailyQueueLite() {
  const todayStr = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
  const savedDate = localStorage.getItem('iampos_lite_queue_date');
  let currentNum = parseInt(localStorage.getItem('iampos_lite_queue_num') || '0', 10);

  if (savedDate !== todayStr) {
    currentNum = 0;
    localStorage.setItem('iampos_lite_queue_date', todayStr);
  }

  const nextNum = currentNum + 1;
  localStorage.setItem('iampos_lite_queue_num', String(nextNum));
  return `Q-${String(nextNum).padStart(3, '0')}`;
}

/**
 * Daily Shift & Cash Drawer Reconciliation for Lite
 */
export function getDailyShiftLite() {
  try {
    const raw = localStorage.getItem('iampos_lite_shift');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    openedAt: new Date().toISOString(),
    openingFloat: 1000,
    cashIn: 0,
    cashOut: 0,
    status: 'open'
  };
}

export function saveDailyShiftLite(shiftData) {
  try {
    localStorage.setItem('iampos_lite_shift', JSON.stringify(shiftData));
  } catch (e) {}
}

export function closeDailyShiftLite(reconciledRecord) {
  try {
    const rawHistory = localStorage.getItem('iampos_lite_shift_history');
    const history = rawHistory ? JSON.parse(rawHistory) : [];
    const updatedHistory = [reconciledRecord, ...history];
    localStorage.setItem('iampos_lite_shift_history', JSON.stringify(updatedHistory));

    // Open new clean shift
    const nextShift = {
      openedAt: new Date().toISOString(),
      openingFloat: reconciledRecord.closingFloat !== undefined ? reconciledRecord.closingFloat : 1000,
      cashIn: 0,
      cashOut: 0,
      status: 'open'
    };
    localStorage.setItem('iampos_lite_shift', JSON.stringify(nextShift));
    return nextShift;
  } catch (e) {
    console.error('Failed to close daily shift', e);
  }
}
