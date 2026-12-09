/**
 * ==============================================================================
 * GOOGLE APPS SCRIPT: UNIVERSAL LICENSE MANAGER & SUPABASE INTEGRATION
 * ==============================================================================
 * สคริปต์นี้ใช้สำหรับติดตั้งใน Google Apps Script (GAS)
 * เชื่อมโยง Google Sheets / GAS Web App เข้ากับ Supabase Master Licensing DB
 * 
 * ความสามารถ:
 * 1. ตรวจสอบ License Key และ Device ID จาก Google Sheets หรือ Web App
 * 2. บันทึกและดึงข้อมูลร้านค้าที่ซื้อระบบไปแบบ Real-time
 * 3. เป็น Webhook API รับข้อมูลการตรวจสอบจาก Domain อื่นๆ
 * ==============================================================================
 */

// คอนฟิกค่าคอนเนกชัน Supabase Master DB (ระบุ URL และ Service Role Key หรือ Anon Key)
const MASTER_CONFIG = {
  SUPABASE_URL: 'https://YOUR_MASTER_PROJECT_ID.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR_MASTER_SUPABASE_ANON_KEY',
  APP_CODE: 'pos_drink' // หรือชื่อโปรเจกต์อื่นๆ เช่น 'gas_sheet_pos'
};

/**
 * 1. ฟังก์ชันตรวจสอบ License Key (ใช้เรียกใน Google Sheets หรือใน Apps Script)
 * @param {string} licenseKey - Store Key ของร้าน เช่น 'NB-STORE-8891-VIPKEY'
 * @param {string} deviceId - รหัสประจำเครื่อง เช่น 'DEV-GAS-001'
 * @param {string} domain - โดเมนที่เรียกตรวจสอบ เช่น 'https://neon-boba-pos.web.app'
 * @return {object} ผลการตรวจสอบสถานะสิทธิ์
 */
function verifyLicenseViaGas(licenseKey, deviceId, domain) {
  const url = `${MASTER_CONFIG.SUPABASE_URL}/rest/v1/rpc/verify_license_v2`;
  
  const payload = {
    p_app_code: MASTER_CONFIG.APP_CODE,
    p_license_key: licenseKey,
    p_device_id: deviceId || 'DEV-GAS-CLIENT',
    p_request_domain: domain || 'google_apps_script',
    p_client_type: 'gas_script',
    p_device_name: 'Google Apps Script Automation'
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'apikey': MASTER_CONFIG.SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${MASTER_CONFIG.SUPABASE_ANON_KEY}`
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const statusCode = response.getResponseCode();
    const result = JSON.parse(response.getContentText());

    if (statusCode === 200) {
      Logger.log(`[GAS License Check] สำเร็จ: ${JSON.stringify(result)}`);
      return result;
    } else {
      Logger.log(`[GAS License Check] ผิดพลาด (${statusCode}): ${response.getContentText()}`);
      return { valid: false, message: result.message || 'เกิดข้อผิดพลาดในการตรวจสอบ' };
    }
  } catch (error) {
    Logger.log(`[GAS Error]: ${error.toString()}`);
    return { valid: false, message: error.toString() };
  }
}

/**
 * 2. ฟังก์ชันสูตรที่ใช้ใน Google Sheets ได้โดยตรง (Custom Spreadsheet Function)
 * ตัวอย่างการใช้งานในเซลล์: =CHECK_LICENSE("NB-STORE-8891-VIPKEY")
 */
function CHECK_LICENSE(licenseKey) {
  if (!licenseKey) return 'กรุณาระบุ License Key';
  const result = verifyLicenseViaGas(licenseKey, 'GAS_SHEET_FORMULA', 'spreadsheet');
  if (result.valid) {
    return `✅ ใช้งานได้ (เหลือ ${result.days_left} วัน)`;
  } else {
    return `❌ ${result.message}`;
  }
}

/**
 * 3. Web App Endpoint (doGet / doPost): ให้ระบบภายนอกหรือ Domain อื่น ยิงผ่าน GAS เข้า Supabase
 */
function doGet(e) {
  const params = e.parameter;
  const key = params.key;
  const devId = params.devId || 'DEV-WEB-APP';
  const domain = params.domain || '';

  if (!key) {
    return ContentService.createTextOutput(JSON.stringify({
      valid: false,
      message: 'Missing key parameter'
    })).setMimeType(ContentService.MimeType.JSON);
  }

  const result = verifyLicenseViaGas(key, devId, domain);
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const result = verifyLicenseViaGas(data.key, data.deviceId, data.domain);
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      valid: false,
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
