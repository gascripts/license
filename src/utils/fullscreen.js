// Universal Mobile Fullscreen Toggle Utility
// Hides mobile browser URL bar and bottom toolbars completely for native app experience

export function toggleFullscreen() {
  if (typeof document === 'undefined') return false;
  const doc = document;
  const docEl = doc.documentElement;

  const isFullscreen = Boolean(
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement
  );

  if (!isFullscreen) {
    if (docEl.requestFullscreen) {
      docEl.requestFullscreen().catch(() => {});
    } else if (docEl.webkitRequestFullscreen) {
      docEl.webkitRequestFullscreen().catch(() => {});
    } else if (docEl.mozRequestFullScreen) {
      docEl.mozRequestFullScreen().catch(() => {});
    } else if (docEl.msRequestFullscreen) {
      docEl.msRequestFullscreen().catch(() => {});
    }
    return true;
  } else {
    if (doc.exitFullscreen) {
      doc.exitFullscreen().catch(() => {});
    } else if (doc.webkitExitFullscreen) {
      doc.webkitExitFullscreen().catch(() => {});
    } else if (doc.mozCancelFullScreen) {
      doc.mozCancelFullScreen().catch(() => {});
    } else if (doc.msExitFullscreen) {
      doc.msExitFullscreen().catch(() => {});
    }
    return false;
  }
}

export function isFullscreenActive() {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement
  );
}
