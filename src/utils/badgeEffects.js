// Helper to determine dazzling neon badge & shimmering text effects based on vip_badge.php
export function getBadgeEffect(badge) {
  if (!badge) return null;
  const b = String(badge).toLowerCase();
  if (b.includes('ขายดี') || b.includes('hot') || b.includes('fire') || b.includes('🔥')) {
    return {
      badgeClass: 'badge-glow-fire',
      textClass: 'vip-txt-bestseller',
      iconClass: 'vip-ico-flash',
      icon: '🔥'
    };
  }
  if (b.includes('โปร') || b.includes('ลด') || b.includes('flash') || b.includes('⚡') || b.includes('deal')) {
    return {
      badgeClass: 'badge-glow-promo',
      textClass: 'vip-txt-promo',
      iconClass: 'vip-ico-flash',
      icon: '⚡'
    };
  }
  if (b.includes('สดชื่น') || b.includes('พีช') || b.includes('peach') || b.includes('🍑') || b.includes('ผลไม้')) {
    return {
      badgeClass: 'badge-glow-fresh',
      textClass: 'vip-txt-fresh',
      iconClass: 'vip-ico-heart',
      icon: '🍑'
    };
  }
  if (b.includes('ซิกเนเจอร์') || b.includes('signature') || b.includes('พรีเมียม') || b.includes('👑') || b.includes('ฮิต') || b.includes('🍃')) {
    return {
      badgeClass: 'badge-glow-royal',
      textClass: 'vip-txt-signature',
      iconClass: 'vip-ico-twinkle',
      icon: '👑'
    };
  }
  return {
    badgeClass: 'badge-glow-general',
    textClass: 'vip-txt-featured',
    iconClass: 'vip-ico-twinkle',
    icon: '✨'
  };
}
