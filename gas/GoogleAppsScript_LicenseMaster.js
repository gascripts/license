// Google Apps Script License Master (Multi-Product: POS / HRPAY / TMS)
// รองรับ product_code, max_employees, max_branches และ device binding

const SHEET_LICENSES = 'License_Keys';
const SHEET_DEVICES = 'License_Devices';

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  try {
    let params = (e && e.parameter) ? Object.assign({}, e.parameter) : {};
    if (e && e.postData && e.postData.contents) {
      try {
        const body = JSON.parse(e.postData.contents);
        params = Object.assign(params, body);
      } catch (err) {}
    }

    const action = String(params.action || 'verify').toLowerCase();
    if (action === 'verify' || action === 'activate') {
      return verifyOrActivateLicense(params);
    }

    return jsonResponse({ valid: false, error: 'UNKNOWN_ACTION', message: 'ไม่รองรับคำสั่ง: ' + action });
  } catch (err) {
    return jsonResponse({ valid: false, error: 'SERVER_ERROR', message: String(err) });
  }
}

function verifyOrActivateLicense(params) {
  const licenseKey = String(params.license_key || params.key || '').trim().toUpperCase();
  const reqProduct = String(params.product_code || '').trim().toUpperCase();
  const deviceId = String(params.device_id || 'DEFAULT_DEVICE').trim();
  const deviceName = String(params.device_name || 'Web/Client').trim();

  if (!licenseKey) {
    return jsonResponse({ valid: false, error: 'MISSING_KEY', message: 'กรุณาระบุ License Key' });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_LICENSES);
  if (!sheet) {
    return jsonResponse({ valid: false, error: 'MISSING_SHEET', message: 'ไม่พบชีต ' + SHEET_LICENSES });
  }

  const rows = sheet.getDataRange().getValues();
  if (rows.length < 2) {
    return jsonResponse({ valid: false, error: 'NOT_FOUND', message: 'ไม่พบข้อมูล License Key ในระบบ' });
  }

  const headers = rows[0].map(h => String(h).trim().toLowerCase());
  const idx = {
    key: headers.indexOf('license_key'),
    product: headers.indexOf('product_code'),
    customer: headers.indexOf('customer_name'),
    plan: headers.indexOf('plan'),
    status: headers.indexOf('status'),
    expires: headers.indexOf('expires_at'),
    maxDevices: headers.indexOf('max_devices'),
    maxEmployees: headers.indexOf('max_employees'),
    maxBranches: headers.indexOf('max_branches'),
  };

  let foundRow = null;
  for (let i = 1; i < rows.length; i++) {
    const rowKey = String(rows[i][idx.key] || '').trim().toUpperCase();
    if (rowKey === licenseKey) {
      foundRow = rows[i];
      break;
    }
  }

  if (!foundRow) {
    return jsonResponse({ valid: false, error: 'INVALID_KEY', message: 'ไม่พบ License Key นี้ในระบบ' });
  }

  const status = String(foundRow[idx.status] || 'ACTIVE').trim().toUpperCase();
  if (status !== 'ACTIVE') {
    return jsonResponse({ valid: false, error: 'SUSPENDED', message: 'License Key ถูกระงับการใช้งาน (' + status + ')' });
  }

  const productCode = idx.product >= 0 ? String(foundRow[idx.product] || 'POS').trim().toUpperCase() : 'POS';
  if (reqProduct && productCode !== reqProduct) {
    return jsonResponse({
      valid: false,
      error: 'WRONG_PRODUCT',
      message: 'License Key นี้ออกให้สำหรับระบบ ' + productCode + ' (ไม่สามารถใช้กับ ' + reqProduct + ')'
    });
  }

  const rawExpires = idx.expires >= 0 ? foundRow[idx.expires] : '';
  let expiresIso = null;
  if (rawExpires) {
    const expDate = new Date(rawExpires);
    if (!isNaN(expDate.getTime())) {
      expiresIso = expDate.toISOString();
      if (expDate.getTime() < Date.now()) {
        return jsonResponse({ valid: false, error: 'EXPIRED', message: 'License Key หมดอายุแล้วเมื่อ ' + expDate.toLocaleDateString('th-TH') });
      }
    }
  }

  const maxDevices = idx.maxDevices >= 0 ? Number(foundRow[idx.maxDevices] || 1) : 1;
  const maxEmployees = idx.maxEmployees >= 0 ? Number(foundRow[idx.maxEmployees] || 20) : 20;
  const maxBranches = idx.maxBranches >= 0 ? Number(foundRow[idx.maxBranches] || 1) : 1;

  // ตรวจสอบการผูก Device / Tenant
  const deviceCheck = registerOrCheckDevice(ss, licenseKey, deviceId, deviceName, maxDevices);
  if (!deviceCheck.allowed) {
    return jsonResponse({
      valid: false,
      error: 'MAX_DEVICES_REACHED',
      message: 'License Key นี้ถูกใช้งานครบจำนวนสูงสุดแล้ว (' + maxDevices + ' บริษัท/เครื่อง)'
    });
  }

  return jsonResponse({
    valid: true,
    license_key: licenseKey,
    product_code: productCode,
    company_name: idx.customer >= 0 ? String(foundRow[idx.customer] || '') : '',
    plan: idx.plan >= 0 ? String(foundRow[idx.plan] || 'PRO') : 'PRO',
    status: 'ACTIVE',
    expires_at: expiresIso,
    limits: {
      max_devices: maxDevices,
      max_employees: maxEmployees,
      max_branches: maxBranches
    }
  });
}

function registerOrCheckDevice(ss, licenseKey, deviceId, deviceName, maxDevices) {
  let devSheet = ss.getSheetByName(SHEET_DEVICES);
  if (!devSheet) {
    devSheet = ss.insertSheet(SHEET_DEVICES);
    devSheet.appendRow(['license_key', 'device_id', 'device_name', 'last_seen_at']);
  }

  const data = devSheet.getDataRange().getValues();
  let count = 0;
  for (let i = 1; i < data.length; i++) {
    const k = String(data[i][0] || '').trim().toUpperCase();
    const d = String(data[i][1] || '').trim();
    if (k === licenseKey) {
      if (d === deviceId) {
        devSheet.getRange(i + 1, 4).setValue(new Date().toISOString());
        return { allowed: true };
      }
      count++;
    }
  }

  if (count >= maxDevices) {
    return { allowed: false };
  }

  devSheet.appendRow([licenseKey, deviceId, deviceName, new Date().toISOString()]);
  return { allowed: true };
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
