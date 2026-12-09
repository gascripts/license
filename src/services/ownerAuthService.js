// Owner-only authentication for LicensApp.
// Uses Supabase Auth (server-verified) instead of the old localStorage credentials.
import { supabaseMaster } from './supabaseMaster';

export const OWNER_EMAIL = (import.meta.env.VITE_OWNER_EMAIL || 'gzcript@gmail.com').trim().toLowerCase();

function mapAuthError(message = '') {
  const msg = String(message).toLowerCase();
  if (msg.includes('invalid login credentials')) return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
  if (msg.includes('email not confirmed')) return 'อีเมลนี้ยังไม่ได้ยืนยัน กรุณาตรวจสอบกล่องจดหมาย';
  if (msg.includes('signups not allowed')) return 'ยังไม่มีบัญชีเจ้าของนี้ใน Supabase Auth กรุณาสร้าง User ในระบบก่อน';
  if (msg.includes('too many requests') || msg.includes('rate limit')) return 'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่';
  if (msg.includes('failed to fetch') || msg.includes('network')) return 'เชื่อมต่อ Supabase ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต';
  return message || 'เข้าสู่ระบบไม่สำเร็จ';
}

export async function signInOwner(email, password) {
  if (!supabaseMaster) {
    return { success: false, error: 'ยังไม่ได้ตั้งค่า Supabase Master URL / Anon Key' };
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || cleanEmail !== OWNER_EMAIL) {
    return { success: false, error: 'บัญชีนี้ไม่ได้รับอนุญาต (เฉพาะเจ้าของระบบเท่านั้น)' };
  }
  if (!password) {
    return { success: false, error: 'กรุณากรอกรหัสผ่าน' };
  }

  const { data, error } = await supabaseMaster.auth.signInWithPassword({
    email: cleanEmail,
    password
  });

  if (error) return { success: false, error: mapAuthError(error.message) };
  if (!data?.user || String(data.user.email || '').toLowerCase() !== OWNER_EMAIL) {
    await signOutOwner();
    return { success: false, error: 'บัญชีนี้ไม่ใช่เจ้าของระบบ' };
  }

  return { success: true, session: data.session, user: data.user };
}

export async function sendOwnerMagicLink(email) {
  if (!supabaseMaster) {
    return { success: false, error: 'ยังไม่ได้ตั้งค่า Supabase Master URL / Anon Key' };
  }
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (cleanEmail !== OWNER_EMAIL) {
    return { success: false, error: 'บัญชีนี้ไม่ได้รับอนุญาต (เฉพาะเจ้าของระบบเท่านั้น)' };
  }

  const { error } = await supabaseMaster.auth.signInWithOtp({
    email: cleanEmail,
    options: {
      shouldCreateUser: true, // เปลี่ยนเป็น true (ปลอดภัยเพราะดัก cleanEmail !== OWNER_EMAIL ไว้แล้ว)
      emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined
    }
  });

  if (error) return { success: false, error: mapAuthError(error.message) };
  return { success: true };
}

export async function getOwnerSession() {
  if (!supabaseMaster) return null;
  const { data, error } = await supabaseMaster.auth.getSession();
  if (error) return null;
  const session = data?.session || null;
  if (!session?.user) return null;
  if (String(session.user.email || '').toLowerCase() !== OWNER_EMAIL) {
    await signOutOwner();
    return null;
  }
  return session;
}

export function onOwnerAuthStateChange(callback) {
  if (!supabaseMaster) return { unsubscribe: () => {} };
  const { data } = supabaseMaster.auth.onAuthStateChange(async (_event, session) => {
    if (session?.user && String(session.user.email || '').toLowerCase() !== OWNER_EMAIL) {
      await signOutOwner();
      callback(null);
      return;
    }
    callback(session);
  });
  return data?.subscription || { unsubscribe: () => {} };
}

export async function signOutOwner() {
  if (!supabaseMaster) return;
  try {
    await supabaseMaster.auth.signOut();
  } catch {
    // ignore network errors on logout
  }
}

export function getOwnerEmail() {
  return OWNER_EMAIL;
}
