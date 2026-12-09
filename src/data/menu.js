export const CATEGORIES = [
  { id: 'all', name: 'ทั้งหมด', nameEn: 'All Drinks', icon: 'Sparkles', color: '#F59E0B' },
  { id: 'milktea', name: 'ชานมไข่มุก', nameEn: 'Milk Tea & Boba', icon: 'CupSoda', color: '#F59E0B' },
  { id: 'fruittea', name: 'ชาผลไม้ & ชาใส', nameEn: 'Fruit Tea', icon: 'Citrus', color: '#F43F5E' },
  { id: 'coffee', name: 'กาแฟสด', nameEn: 'Specialty Coffee', icon: 'Coffee', color: '#D97706' },
  { id: 'cocoa', name: 'นมสด & โกโก้', nameEn: 'Signature Milk', icon: 'Milk', color: '#8B5CF6' },
  { id: 'soda', name: 'อิตาเลียนโซดา', nameEn: 'Sparkling Soda', icon: 'Flame', color: '#06B6D4' }
];

export const SERVING_TYPES = [
  { id: 'hot', name: 'ร้อน', nameEn: 'Hot', icon: 'Flame', color: '#EF4444', addon: 0 },
  { id: 'iced', name: 'เย็น', nameEn: 'Iced', icon: 'Snowflake', color: '#06B6D4', addon: 0 },
  { id: 'frappe', name: 'ปั่น', nameEn: 'Frappe', icon: 'Sparkles', color: '#8B5CF6', addon: 10 },
  { id: 'other', name: 'อื่นๆ', nameEn: 'Other', icon: 'Coffee', color: '#9CA3AF', addon: 0 }
];

export const SIZES = [
  { id: 'S', name: 'แก้วเล็ก (12 oz)', shortName: 'S (12oz)', price: -5, tag: 'Small' },
  { id: 'M', name: 'แก้วกลาง (16 oz)', shortName: 'M (16oz)', price: 0, tag: 'Standard' },
  { id: 'L', name: 'แก้วใหญ่ (22 oz)', shortName: 'L (22oz)', price: 10, tag: 'Popular (+10฿)' }
];

export const SWEETNESS_LEVELS = [
  { id: 0, label: '0%', desc: 'ไม่หวานเลย', color: '#9CA3AF' },
  { id: 25, label: '25%', desc: 'หวานน้อยมาก', color: '#6EE7B7' },
  { id: 50, label: '50%', desc: 'หวาน 50%', color: '#34D399' },
  { id: 100, label: '100%', desc: 'หวานปกติ', color: '#F59E0B' },
  { id: 125, label: '125%', desc: 'หวานฉ่ำ', color: '#F43F5E' }
];

export const ICE_LEVELS = [
  { id: 'normal', name: 'น้ำแข็งปกติ', tag: 'Standard' },
  { id: 'less', name: 'น้ำแข็งน้อย', tag: 'Less Ice' },
  { id: 'none', name: 'ไม่ใส่น้ำแข็ง', tag: 'No Ice' },
  { id: 'frappe', name: 'ปั่นละเอียด (+10฿)', price: 10, tag: 'Frappe' }
];

export const TOPPINGS = [
  { id: 'boba', name: 'ไข่มุกบราวน์ชูการ์', price: 10, color: '#F59E0B', popular: true },
  { id: 'crystal', name: 'บุกคริสตัลใส', price: 15, color: '#38BDF8', popular: true },
  { id: 'pudding', name: 'พุดดิ้งไข่คัสตาร์ด', price: 15, color: '#FBBF24', popular: false },
  { id: 'cheese', name: 'ชีสโฟมเบิร์นไฟ', price: 20, color: '#FDE047', popular: true },
  { id: 'aloe', name: 'ว่านหางจระเข้กรุบ', price: 15, color: '#34D399', popular: false },
  { id: 'popping', name: 'ป๊อปสตรอว์เบอร์รี่', price: 15, color: '#FB7185', popular: false }
];

export const MENU_ITEMS = [
  // Milk Tea
  {
    id: 'mt-01',
    name: 'ชานมไต้หวันบราวน์ชูการ์',
    nameEn: 'Taiwan Brown Sugar Milk Tea',
    category: 'milktea',
    price: 50,
    originalPrice: 60,
    badge: 'ขายดี 🔥',
    color: '#F59E0B',
    defaultSweetness: 100,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'bubble-tea'
  },
  {
    id: 'mt-02',
    name: 'ชาไทยพรีเมียมเอ็กซ์ตร้า',
    nameEn: 'Royal Thai Milk Tea',
    category: 'milktea',
    price: 45,
    badge: 'ซิกเนเจอร์ 👑',
    color: '#EA580C',
    defaultSweetness: 100,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'thai-tea'
  },
  {
    id: 'mt-03',
    name: 'ชานมเผือกหอมทาโร่ลาเต้',
    nameEn: 'Taro Cream Milk Tea',
    category: 'milktea',
    price: 55,
    badge: 'ฮิตในวัยรุ่น 💜',
    color: '#8B5CF6',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'taro'
  },
  {
    id: 'mt-04',
    name: 'มัทฉะลาเต้เกียวโตอูจิ',
    nameEn: 'Kyoto Uji Matcha Latte',
    category: 'milktea',
    price: 65,
    originalPrice: 75,
    badge: 'พรีเมียม 🍃',
    color: '#10B981',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'matcha'
  },
  {
    id: 'mt-05',
    name: 'ชาเขียวนมมะลิหอมละมุน',
    nameEn: 'Jasmine Green Milk Tea',
    category: 'milktea',
    price: 45,
    color: '#84CC16',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'jasmine'
  },
  {
    id: 'mt-06',
    name: 'ชาโฮจิฉะคั่วลาเต้',
    nameEn: 'Roasted Hojicha Latte',
    category: 'milktea',
    price: 60,
    color: '#92400E',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'hojicha'
  },

  // Fruit Tea
  {
    id: 'ft-01',
    name: 'ชาพีชไวท์การ์เดนสดชื่น',
    nameEn: 'White Peach Sparkling Tea',
    category: 'fruittea',
    price: 55,
    originalPrice: 65,
    badge: 'สดชื่นมาก 🍑',
    color: '#FB7185',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'peach'
  },
  {
    id: 'ft-02',
    name: 'ชาเสาวรสผสมเนื้อแท้',
    nameEn: 'Passion Fruit Real Pulp Tea',
    category: 'fruittea',
    price: 50,
    badge: 'เปรี้ยวหวานลงตัว',
    color: '#FBBF24',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'passion'
  },
  {
    id: 'ft-03',
    name: 'ชาสตรอว์เบอร์รี่ชีสเค้ก',
    nameEn: 'Strawberry Cheese Cream Tea',
    category: 'fruittea',
    price: 65,
    badge: 'ชีสแน่น 🍓',
    color: '#F43F5E',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'strawberry-cheese'
  },
  {
    id: 'ft-04',
    name: 'ชาอู่หลงน้ำผึ้งมะนาวสด',
    nameEn: 'Honey Lemon Oolong Tea',
    category: 'fruittea',
    price: 50,
    color: '#F59E0B',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'honey-lemon'
  },
  {
    id: 'ft-05',
    name: 'ชาลิ้นจี่กุหลาบฝรั่งเศส',
    nameEn: 'French Rose Lychee Tea',
    category: 'fruittea',
    price: 55,
    color: '#F472B6',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'lychee'
  },

  // Specialty Coffee
  {
    id: 'cf-01',
    name: 'เอสเพรสโซเย็นสูตรเข้ม (Es-Yen)',
    nameEn: 'Signature Thai Iced Espresso',
    category: 'coffee',
    price: 50,
    badge: 'ตื่นเต็มตา ⚡',
    color: '#78350F',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'espresso'
  },
  {
    id: 'cf-02',
    name: 'อเมริกาโน่น้ำส้มยูซุโซดา',
    nameEn: 'Yuzu Soda Sparkling Americano',
    category: 'coffee',
    price: 65,
    badge: 'ขายดี 🍊',
    color: '#D97706',
    defaultSweetness: 25,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'yuzu-coffee'
  },
  {
    id: 'cf-03',
    name: 'คาราเมลมัคคิอาโตโฟมนุ่ม',
    nameEn: 'Iced Caramel Macchiato',
    category: 'coffee',
    price: 60,
    color: '#B45309',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'macchiato'
  },
  {
    id: 'cf-04',
    name: 'ดาร์กมอคค่าช็อกชิป',
    nameEn: 'Dark Mocha Chocolate Chip',
    category: 'coffee',
    price: 65,
    color: '#451A03',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'mocha'
  },

  // Milk & Cocoa
  {
    id: 'mc-01',
    name: 'ดาร์กโกโก้หนืดเข้มข้น 100%',
    nameEn: 'Signature Mud Dark Cocoa',
    category: 'cocoa',
    price: 55,
    badge: 'เด็กชอบมาก 🍫',
    color: '#3B1E13',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'cocoa'
  },
  {
    id: 'mc-02',
    name: 'นมสดฮอกไกโดบราวน์ชูการ์',
    nameEn: 'Hokkaido Fresh Milk Lava',
    category: 'cocoa',
    price: 55,
    badge: 'ไม่มีคาเฟอีน 🥛',
    color: '#F3F4F6',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'fresh-milk'
  },
  {
    id: 'mc-03',
    name: 'พิงค์มิลค์นมชมพูวัยใส',
    nameEn: 'Pastel Strawberry Pink Milk',
    category: 'cocoa',
    price: 40,
    badge: 'ขวัญใจเด็กๆ 🌸',
    color: '#EC4899',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'pink-milk'
  },
  {
    id: 'mc-04',
    name: 'มิลค์กี้คาราเมลบัตเตอร์',
    nameEn: 'Butter Caramel Cream Milk',
    category: 'cocoa',
    price: 50,
    color: '#F59E0B',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'caramel-milk'
  },

  // Italian Soda
  {
    id: 'sd-01',
    name: 'บลูโอเชียนคูราโซ่โซดา',
    nameEn: 'Blue Ocean Curacao Soda',
    category: 'soda',
    price: 45,
    badge: 'สีสวยถ่ายรูป 🌊',
    color: '#0284C7',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'blue-soda'
  },
  {
    id: 'sd-02',
    name: 'แอปเปิ้ลเขียวป๊อปสปาร์ค',
    nameEn: 'Green Apple Pop Soda',
    category: 'soda',
    price: 45,
    color: '#65A30D',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'apple-soda'
  },
  {
    id: 'sd-03',
    name: 'สตรอว์เบอร์รี่เลมอนฟิซซ์',
    nameEn: 'Strawberry Lemon Fizz Soda',
    category: 'soda',
    price: 45,
    color: '#E11D48',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'berry-soda'
  },
  {
    id: 'sd-04',
    name: 'บ๊วยสไปรท์มะนาวซ่าสะใจ',
    nameEn: 'Plum Lime Fizzy Soda',
    category: 'soda',
    price: 45,
    badge: 'สดชื่นตาสว่าง',
    color: '#84CC16',
    defaultSweetness: 50,
    defaultSize: 'M',
    defaultIce: 'normal',
    available: true,
    imageCode: 'plum-soda'
  }
];

export const PROMO_DISCOUNTS = [
  { code: 'STUDENT10', label: 'ส่วนลดนักเรียน/นักศึกษา', discountType: 'percent', value: 10 },
  { code: 'TEEN15', label: 'วัยรุ่นลดทันที 15฿', discountType: 'fixed', value: 15 },
  { code: 'HAPPYHOUR', label: 'Happy Hour ชานมลด 10฿', discountType: 'fixed', value: 10 }
];

export const DEFAULT_BADGES = [
  'ขายดี 🔥',
  'โปรโมชั่น ⚡',
  'สดชื่นมาก 🍑',
  'เมนูแนะนำ ⭐',
  'ซิกเนเจอร์ 👑',
  'พรีเมียม 🍃',
  'ใหม่ล่าสุด ✨',
  'ลดพิเศษ 50% 🏷️'
];

export const DEFAULT_MEMBERSHIP_TIERS = [
  {
    id: 'tier-1',
    level: 1,
    name: 'สมาชิกทั่วไป (General Member)',
    minPoints: 0,
    minSpent: 0,
    discountPercent: 0,
    color: '#9CA3AF',
    badgeText: 'ทั่วไป',
    benefits: 'สะสมแต้มปกติ (ยอดซื้อ 10฿ = 1 แต้ม)'
  },
  {
    id: 'tier-2',
    level: 2,
    name: 'สมาชิกเหรียญทอง (Gold Member)',
    minPoints: 100,
    minSpent: 1000,
    discountPercent: 5,
    color: '#F59E0B',
    badgeText: 'Gold',
    benefits: 'ส่วนลด 5% ทุกเมนู + สิทธิ์แลกแต้มพิเศษ'
  },
  {
    id: 'tier-3',
    level: 3,
    name: 'สมาชิกแพลทินัม (Platinum Member)',
    minPoints: 300,
    minSpent: 3000,
    discountPercent: 10,
    color: '#06B6D4',
    badgeText: 'Platinum',
    benefits: 'ส่วนลด 10% ทุกเมนู + ฟรีท็อปปิ้ง 1 อย่างต่อบิล'
  },
  {
    id: 'tier-4',
    level: 4,
    name: 'สมาชิก VIP ไดมอนด์ (VIP Diamond)',
    minPoints: 600,
    minSpent: 6000,
    discountPercent: 15,
    color: '#A855F7',
    badgeText: 'VIP Diamond',
    benefits: 'ส่วนลด 15% ทุกเมนู + แต้มสะสมคูณสอง (2x) + สิทธิ์พิเศษวันเกิด'
  }
];

export const DEFAULT_PROMOTIONS = [
  {
    id: 'promo-01',
    title: '🎉 โปรต้อนรับเปิดร้าน รับส่วนลด 20%!',
    description: 'สั่งซื้อเครื่องดื่มทุกเมนูลดทันที 20% เพื่อส่งมอบความสดชื่นแบบเต็มพิกัด',
    discountCode: 'WELCOME20',
    discountPercent: 20,
    imageUrl: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=800&q=80',
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    isActive: true,
    popupOnEntry: true
  },
  {
    id: 'promo-02',
    title: '🍑 ชาพีชสดชื่นมาก ซื้อ 2 แก้ว ฟรีไข่มุกหนึบ!',
    description: 'ดับร้อนสดชื่นกับชาผลไม้พรีเมียม ซื้อ 2 แก้วขึ้นไปรับฟรีท็อปปิ้งไข่มุกทันที',
    discountCode: 'PEACHLOVE',
    discountPercent: 0,
    imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80',
    startDate: '2026-11-15',
    endDate: '2026-12-15',
    isActive: true,
    popupOnEntry: false
  }
];
