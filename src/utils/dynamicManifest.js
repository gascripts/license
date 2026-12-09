/**
 * dynamicManifest.js
 * Configures Document Title and Apple Mobile Web App metadata based on the active store.
 * NOTE: Keeps static /manifest.json href intact so Chromium Android can mint a native
 * WebAPK (blob: URLs are rejected by Google's WebAPK minting service, which causes
 * Chrome to fall back to an ordinary browser shortcut with address bar).
 */

export function updateStorePwaMetadata(storeName, storeSlug) {
  if (typeof window === 'undefined') return;

  const resolvedName = storeName ? `${storeName}` : 'IAM POS PRO';
  const resolvedShort = storeName ? storeName.slice(0, 16) : 'IAM POS';

  // 1. Update Document Title
  document.title = `${resolvedName} | สั่งเครื่องดื่มออนไลน์ & POS`;

  // 2. Update Apple Mobile Web App Title
  let appleTitleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (!appleTitleMeta) {
    appleTitleMeta = document.createElement('meta');
    appleTitleMeta.setAttribute('name', 'apple-mobile-web-app-title');
    document.head.appendChild(appleTitleMeta);
  }
  appleTitleMeta.setAttribute('content', resolvedShort);

  // 3. Ensure Manifest link points to the real static manifest (never a blob: URL)
  let manifestLink = document.querySelector('link[rel="manifest"]');
  const isLicensePage = window.location.pathname.includes('license');
  const targetManifest = isLicensePage ? '/manifest-license.json' : '/manifest.json';

  if (!manifestLink) {
    manifestLink = document.createElement('link');
    manifestLink.setAttribute('rel', 'manifest');
    manifestLink.setAttribute('href', targetManifest);
    document.head.appendChild(manifestLink);
  } else if (manifestLink.getAttribute('href') !== targetManifest && !manifestLink.getAttribute('href')?.startsWith('/manifest')) {
    // Revert any rogue blob: or data: URLs back to canonical static manifest
    manifestLink.setAttribute('href', targetManifest);
  }
}
