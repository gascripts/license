// Device Hierarchy & Anti-Theft Conflict Management Service
import { generateWindowsCdKey } from '../utils/cdkey';

export const DEVICE_SECURITY_LOGS_KEY = 'licensapp_device_security_logs_v4';

/**
 * 1. Generate a new Device License Key (PIN / CD-Key)
 * Format: DEV01-XXXXX-XXXXX-XXXXX-XXXXX
 */
export function generateDeviceLicenseKey(prefix = 'DEV') {
  return generateWindowsCdKey();
}

/**
 * 2. Device Statuses:
 * - 'active_online' : กำลังออนไลน์ใช้งานปกติ
 * - 'bound_locked'   : ผูกกับเครื่องนี้แล้ว (Hardware Locked)
 * - 'suspended'      : ถูกระงับสิทธิ์ชั่วคราวโดยแอดมิน
 * - 'conflict_alert' : มีเครื่องอื่นพยายามแอบนำคีย์นี้ไปใช้ (ถูกเตะออกและแจ้งเตือน)
 */

/**
 * 3. Handle Duplicate Device Key Usage (Anti-Theft Enforcement)
 * Policy:
 * - หากเครื่อง B พยายามกรอก Device Key ที่เครื่อง A กำลังผูกอยู่:
 *   1) เครื่อง B จะถูกปฏิเสธทันที และระบุว่า "คีย์นี้ถูกใช้งานและผูกกับเครื่องอื่นแล้ว"
 *   2) เครื่อง B ถูกบันทึก Mac/Hardware Fingerprint และระงับสิทธิ์ 1 ชม.
 *   3) เครื่อง A (เครื่องแท้) จะได้รับแจ้งเตือนฉุกเฉิน (Conflict Alert Modal)
 *   4) บันทึก Log เข้าสู่ LicensApp ทันที
 */
export function recordDeviceConflictAttempt({
  storeId,
  branchId,
  deviceKey,
  legitimateDeviceId,
  intruderDeviceId,
  ip = '127.0.0.1',
  actionTaken = 'BLOCKED_INTRUDER_PRESERVED_ORIGINAL'
}) {
  const log = {
    id: `SEC-${Date.now()}`,
    timestamp: new Date().toISOString(),
    storeId,
    branchId,
    deviceKey,
    legitimateDeviceId,
    intruderDeviceId,
    ip,
    actionTaken,
    message: `มีการตรวจพบการพยายามสวมรอยใช้ Device Key [${deviceKey}] จากเครื่องแปลกหน้า (${intruderDeviceId}) ระบบได้บล็อกเครื่องแปลกหน้า และคงสิทธิ์เครื่องเดิม (${legitimateDeviceId}) ไว้ปลอดภัย`
  };

  const logs = getDeviceSecurityLogs();
  const updated = [log, ...logs.slice(0, 99)]; // Keep last 100 logs
  try {
    localStorage.setItem(DEVICE_SECURITY_LOGS_KEY, JSON.stringify(updated));
  } catch {}

  return log;
}

export function getDeviceSecurityLogs() {
  try {
    const raw = localStorage.getItem(DEVICE_SECURITY_LOGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'SEC-INIT-01',
      timestamp: new Date().toISOString(),
      storeId: 'STORE-8891',
      branchId: 'br-01',
      deviceKey: 'DEV01-SIAMT-EA881-99KLP-9V3MT',
      legitimateDeviceId: 'DEV-1920-A8F2-4411',
      intruderDeviceId: 'DEV-UNKNOWN-9988-PIRATE',
      actionTaken: 'BLOCKED_INTRUDER_PRESERVED_ORIGINAL',
      message: 'ตรวจพบเครื่องอื่นพยายามใช้คีย์เครื่องแคชเชียร์ 1 ระบบทำการปฏิเสธเครื่องแปลกหน้าทันที และรักษาการทำงานของเครื่องเดิมไว้'
    }
  ];
}
