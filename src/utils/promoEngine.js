/**
 * Advanced Promotion Engine & Delivery Platform Channels
 * Supports BOGO (1 แถม 1), 2nd Cup 50% off, Happy Hour time-based discounts,
 * Combo sets, and Delivery platform GP calculation (Grab, LINE MAN, ShopeeFood, Robinhood).
 */

export const DELIVERY_CHANNELS = {
  pos: {
    id: 'pos',
    name: 'หน้าร้าน (POS)',
    shortName: 'หน้าร้าน',
    gpRate: 0,
    color: '#F59E0B',
    bgColor: 'bg-amber-500/15 text-amber-500 border-amber-500/30'
  },
  grab: {
    id: 'grab',
    name: 'GrabFood',
    shortName: 'Grab',
    gpRate: 32.1, // 30% GP + 7% VAT on GP = 32.1%
    color: '#00B14F',
    bgColor: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
  },
  lineman: {
    id: 'lineman',
    name: 'LINE MAN',
    shortName: 'LINE MAN',
    gpRate: 32.1,
    color: '#06C755',
    bgColor: 'bg-green-500/15 text-green-500 border-green-500/30'
  },
  shopee: {
    id: 'shopee',
    name: 'ShopeeFood',
    shortName: 'Shopee',
    gpRate: 30.0,
    color: '#EE4D2D',
    bgColor: 'bg-orange-500/15 text-orange-500 border-orange-500/30'
  },
  robinhood: {
    id: 'robinhood',
    name: 'Robinhood',
    shortName: 'Robinhood',
    gpRate: 20.0,
    color: '#7E3AF2',
    bgColor: 'bg-purple-500/15 text-purple-500 border-purple-500/30'
  }
};

export const DEFAULT_PROMOTIONS_LIST = [
  {
    id: 'promo-bogo-1',
    type: 'bogo', // Buy 1 Get 1 Free
    name: 'โปร 1 แถม 1 ชาไทยพรีเมียม ⚡',
    description: 'ซื้อชาไทยพรีเมียม 2 แก้ว แก้วที่ 2 ฟรีทันที (ระบบคำนวณอัตโนมัติ)',
    targetDrinkId: 'mt-02', // ชาไทยพรีเมียมเอ็กซ์ตร้า
    buyQty: 2,
    freeQty: 1,
    isActive: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31'
  },
  {
    id: 'promo-second-50',
    type: 'second_half', // Second cup 50% off
    name: 'แก้วที่ 2 ลด 50% ชานมไต้หวัน 🧋',
    description: 'สั่งชานมไต้หวัน 2 แก้ว แก้วที่ 2 ลดทันที 50%',
    targetDrinkId: 'mt-01', // ชานมไต้หวันบราวน์ชูการ์
    discountPercent: 50,
    isActive: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31'
  },
  {
    id: 'promo-happy-hour',
    type: 'happy_hour', // Time-based discount
    name: 'Happy Hour บ่ายสดชื่น ลดแก้วละ 10฿ ☀️',
    description: 'ลดทันที 10 บาททุกแก้ว ทุกวันจันทร์-ศุกร์ เวลา 13:00 - 16:00 น.',
    discountPerCup: 10,
    startHour: 13,
    endHour: 16,
    isActive: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31'
  },
  {
    id: 'promo-combo-matcha',
    type: 'combo', // Free topping combo
    name: 'มัทฉะเลิฟเวอร์ ฟรีไข่มุกบราวน์ชูการ์ 🍃',
    description: 'สั่งมัทฉะลาเต้เกียวโตอูจิ รับฟรีไข่มุกบราวน์ชูการ์มูลค่า 10฿',
    targetDrinkId: 'mt-04',
    targetToppingId: 'boba',
    discountAmount: 10,
    isActive: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31'
  }
];

/**
 * Calculates all active automatic promotions on the given cart
 * Returns total discount and applied promotion breakdown
 */
export function evaluateCartPromotions(cart = [], activePromotions = DEFAULT_PROMOTIONS_LIST) {
  if (!cart || cart.length === 0) {
    return { autoDiscountTotal: 0, appliedPromos: [] };
  }

  const appliedPromos = [];
  let autoDiscountTotal = 0;
  const now = new Date();
  const currentHour = now.getHours();
  const currentDay = now.getDay(); // 0 = Sunday, 1-5 = Mon-Fri, 6 = Sat

  activePromotions.forEach((promo) => {
    if (!promo.isActive) return;

    // Check Date Range if present
    if (promo.startDate && new Date(promo.startDate).getTime() > now.getTime()) return;
    if (promo.endDate && new Date(promo.endDate + 'T23:59:59').getTime() < now.getTime()) return;

    // 1. BOGO (1 แถม 1)
    if (promo.type === 'bogo') {
      const matchingItems = cart.filter((item) =>
        promo.targetDrinkId ? item.drinkId === promo.targetDrinkId : true
      );
      const totalMatchingCups = matchingItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

      if (totalMatchingCups >= 2) {
        // Find cheapest item among matching
        const minPrice = Math.min(...matchingItems.map((item) => item.basePrice || item.price || item.totalPrice));
        const freeCups = Math.floor(totalMatchingCups / 2);
        const discountVal = minPrice * freeCups;

        if (discountVal > 0) {
          autoDiscountTotal += discountVal;
          appliedPromos.push({
            id: promo.id,
            name: promo.name,
            type: 'bogo',
            discountAmount: discountVal,
            description: `แถมฟรี ${freeCups} แก้ว (-${discountVal}฿)`
          });
        }
      }
    }

    // 2. Second Cup 50% Off
    else if (promo.type === 'second_half') {
      const matchingItems = cart.filter((item) =>
        promo.targetDrinkId ? item.drinkId === promo.targetDrinkId : true
      );
      const totalMatchingCups = matchingItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

      if (totalMatchingCups >= 2) {
        const minPrice = Math.min(...matchingItems.map((item) => item.basePrice || item.price || item.totalPrice));
        const discountedCups = Math.floor(totalMatchingCups / 2);
        const discountVal = Math.round(minPrice * (promo.discountPercent || 50) / 100) * discountedCups;

        if (discountVal > 0) {
          autoDiscountTotal += discountVal;
          appliedPromos.push({
            id: promo.id,
            name: promo.name,
            type: 'second_half',
            discountAmount: discountVal,
            description: `แก้วที่ 2 ลด 50% x ${discountedCups} แก้ว (-${discountVal}฿)`
          });
        }
      }
    }

    // 3. Happy Hour (Time Range Auto-Discount)
    else if (promo.type === 'happy_hour') {
      const startH = promo.startHour !== undefined ? promo.startHour : 13;
      const endH = promo.endHour !== undefined ? promo.endHour : 16;
      const isWeekdaysOnly = promo.weekdaysOnly !== false;

      const isMatchingDay = isWeekdaysOnly ? currentDay >= 1 && currentDay <= 5 : true;
      const isMatchingHour = currentHour >= startH && currentHour < endH;

      if (isMatchingDay && isMatchingHour) {
        const totalCups = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        const discountPerCup = promo.discountPerCup || 10;
        const discountVal = totalCups * discountPerCup;

        if (discountVal > 0) {
          autoDiscountTotal += discountVal;
          appliedPromos.push({
            id: promo.id,
            name: promo.name,
            type: 'happy_hour',
            discountAmount: discountVal,
            description: `Happy Hour (${startH}:00-${endH}:00 น.) ลดแก้วละ ${discountPerCup}฿ x ${totalCups} แก้ว`
          });
        }
      }
    }

    // 4. Combo Set (Drink + Topping)
    else if (promo.type === 'combo') {
      let comboDiscount = 0;
      cart.forEach((item) => {
        if (item.drinkId === promo.targetDrinkId && item.toppings && item.toppings.some((t) => t.id === promo.targetToppingId)) {
          comboDiscount += (promo.discountAmount || 10) * (item.quantity || 1);
        }
      });

      if (comboDiscount > 0) {
        autoDiscountTotal += comboDiscount;
        appliedPromos.push({
          id: promo.id,
          name: promo.name,
          type: 'combo',
          discountAmount: comboDiscount,
          description: `คอมโบรับฟรีท็อปปิ้ง (-${comboDiscount}฿)`
        });
      }
    }
  });

  return { autoDiscountTotal, appliedPromos };
}

/**
 * Calculates delivery GP and net store revenue for an order
 */
export function calculateDeliveryFinancials(channelId = 'pos', totalAmount = 0, customGpRate = null) {
  const channel = DELIVERY_CHANNELS[channelId] || DELIVERY_CHANNELS.pos;
  const gpRate = customGpRate !== null ? Number(customGpRate) : channel.gpRate;
  const gross = Number(totalAmount) || 0;
  const gpAmount = Math.round(gross * (gpRate / 100) * 100) / 100;
  const netIncome = Math.round((gross - gpAmount) * 100) / 100;

  return {
    channelId: channel.id,
    channelName: channel.name,
    grossAmount: gross,
    gpRate,
    gpAmount,
    netIncome
  };
}
