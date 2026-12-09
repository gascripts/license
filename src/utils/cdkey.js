// Windows CD-Key Generator & Formatter
// Generates cryptographically strong 25-character keys in 5x5 groups: XXXXX-XXXXX-XXXXX-XXXXX-XXXXX

const CDKEY_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Exclude 0, 1, O, I to avoid ambiguity

export function generateWindowsCdKey() {
  const getGroup = () => {
    let group = '';
    const buffer = new Uint8Array(5);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(buffer);
      for (let i = 0; i < 5; i++) {
        group += CDKEY_CHARS[buffer[i] % CDKEY_CHARS.length];
      }
    } else {
      for (let i = 0; i < 5; i++) {
        group += CDKEY_CHARS[Math.floor(Math.random() * CDKEY_CHARS.length)];
      }
    }
    return group;
  };

  return `${getGroup()}-${getGroup()}-${getGroup()}-${getGroup()}-${getGroup()}`;
}

export function formatCdKeyInput(value) {
  if (!value) return '';
  // Remove non-alphanumeric
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  // Slice to max 25 chars
  const truncated = cleaned.slice(0, 25);
  // Group in 5s
  const parts = [];
  for (let i = 0; i < truncated.length; i += 5) {
    parts.push(truncated.slice(i, i + 5));
  }
  return parts.join('-');
}

export function isValidCdKeyFormat(key) {
  if (!key) return false;
  const regex = /^[2-9A-HJ-NP-Z]{5}-[2-9A-HJ-NP-Z]{5}-[2-9A-HJ-NP-Z]{5}-[2-9A-HJ-NP-Z]{5}-[2-9A-HJ-NP-Z]{5}$/i;
  // Also accept standard alphanumeric 5x5
  const broadRegex = /^[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}$/i;
  return broadRegex.test(key.trim());
}

export { DEMO_STORE_KEY } from '../data/resale.js';
