// Client SDK & Code Generator for New Domains & External Partners
// Integrates License Key, Device Activation & Central Social Login API

export function generateIntegrationSnippet({
  language = 'javascript',
  domain = 'https://custom-pos.web.app',
  apiKey = 'KEY_API_INTEGRATION_TOKEN',
  platform = 'custom_web',
  socialConfig = {}
}) {
  const masterUrl = 'https://licensapp.web.app';
  const supabaseUrl = 'https://pnhtcxumapthwzawplzd.supabase.co';
  const supabaseAnon = 'sb_publishable_drd85mFJI26kn2hAnZf1Qw_QkRM2bdv';

  if (language === 'javascript' || language === 'react') {
    return `/**
 * LicensApp Multi-Platform Client SDK & Social Login Auto-Connector
 * Target Domain: ${domain}
 * Platform Type: ${platform}
 */
import { createClient } from '@supabase/supabase-js';

// 1. Initialize LicensApp Master DB Client
export const licensAppMaster = createClient(
  '${supabaseUrl}',
  '${supabaseAnon}'
);

const API_KEY = '${apiKey}';
const CURRENT_DOMAIN = '${domain}';

// 2. Hardware / Device Fingerprint Generator
export function getMachineFingerprint() {
  let devId = localStorage.getItem('app_device_fingerprint');
  if (!devId) {
    const screenRes = typeof window !== 'undefined' ? \`\${window.screen.width}x\${window.screen.height}\` : '1920x1080';
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    devId = \`DEV-\${btoa(screenRes).slice(0, 4)}-\${rand}\`;
    localStorage.setItem('app_device_fingerprint', devId);
  }
  return devId;
}

// 3. Request New Demo Sandbox (Locked to this device + Instant Trial DB)
export async function applyForTrialDemo({ storeName, contactName, phone }) {
  const deviceId = getMachineFingerprint();
  const res = await fetch('${masterUrl}/api/trial-request', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-LicensApp-Api-Key': API_KEY
    },
    body: JSON.stringify({
      domain: CURRENT_DOMAIN,
      platform: '${platform}',
      deviceId,
      storeName,
      contactName,
      phone,
      appliedAt: new Date().toISOString()
    })
  });
  return await res.json();
}

// 4. Verify License Key with Anti-Copy / Hardware Lock
export async function verifyLicenseKey(licenseKey) {
  const deviceId = getMachineFingerprint();
  try {
    const { data, error } = await licensAppMaster.rpc('verify_license_v2', {
      p_app_code: 'pos_drink',
      p_license_key: licenseKey,
      p_device_id: deviceId,
      p_request_domain: CURRENT_DOMAIN,
      p_client_type: 'web'
    });
    if (error) throw error;
    return data;
  } catch (err) {
    console.error('License Verification Failed:', err);
    return { valid: false, error: err.message };
  }
}

// 5. Fetch Central Social Login Configuration (Auto-Sync)
export async function fetchSocialLoginConfig() {
  try {
    // Public identifiers only — secrets (SMS API key, LINE secret) stay server-side.
    const { data } = await licensAppMaster
      .from('app_configs')
      .select('value')
      .eq('app_code', 'pos_drink')
      .eq('config_key', 'social_login')
      .maybeSingle();
    return data?.value?.${platform} || {
      lineLiffId: '${socialConfig.lineLiffId || ''}',
      lineChannelId: '${socialConfig.lineChannelId || ''}',
      googleClientId: '${socialConfig.googleClientId || ''}',
      facebookAppId: '${socialConfig.facebookAppId || ''}'
    };
  } catch {
    return null;
  }
}`;
  }

  if (language === 'curl') {
    return `# 1. Verify License Key with Hardware Lock
curl -X POST "${supabaseUrl}/rest/v1/rpc/verify_license_v2" \\
  -H "apikey: ${supabaseAnon}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "p_app_code": "pos_drink",
    "p_license_key": "YOUR_STORE_CD_KEY",
    "p_device_id": "DEV-YOUR-DEVICE-ID",
    "p_request_domain": "${domain}",
    "p_client_type": "web"
  }'

# 2. Fetch Central Social Login API Settings
curl -X GET "${supabaseUrl}/rest/v1/app_configs?app_code=eq.pos_drink&config_key=eq.social_login&select=value" \\
  -H "apikey: ${supabaseAnon}"`;
  }

  if (language === 'gas' || language === 'apps_script') {
    return `/**
 * Google Apps Script (GAS) LicensApp Integration
 * Target: ${domain}
 */
function verifyLicenseWithMaster(licenseKey, deviceId) {
  var url = "${supabaseUrl}/rest/v1/rpc/verify_license_v2";
  var payload = {
    "p_app_code": "pos_drink",
    "p_license_key": licenseKey,
    "p_device_id": deviceId,
    "p_request_domain": "${domain}",
    "p_client_type": "gas"
  };
  
  var options = {
    "method": "post",
    "contentType": "application/json",
    "headers": {
      "apikey": "${supabaseAnon}"
    },
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true
  };
  
  var response = UrlFetchApp.fetch(url, options);
  return JSON.parse(response.getContentText());
}`;
  }

  return '';
}
