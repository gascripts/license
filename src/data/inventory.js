// Multi-Unit Inventory & Recipe Formulation Engine
// Supports Base Metric Units (g, ml, pc), Primary Packages (ถุง 1 กก., แกลลอน, ลัง),
// and Free Choice of Brewing Units (กรัม, ช้อนชา, ช้อนโต๊ะ, ปั๊ม, ออนซ์, ทัพพี) with Auto-Conversions.

export const UNIT_TYPES = {
  WEIGHT: 'weight',     // Base: g (กรัม)
  VOLUME: 'volume',     // Base: ml (มล.)
  COUNT: 'count'        // Base: pc (ใบ/ชิ้น/เส้น)
};

// Standard units configuration by metric type
export const PRESET_UNITS = {
  weight: [
    { id: 'g', label: 'กรัม (g)', factorToBase: 1 },
    { id: 'tsp', label: 'ช้อนชา (10g)', factorToBase: 10 },
    { id: 'tsp_small', label: 'ช้อนชาเล็ก (5g)', factorToBase: 5 },
    { id: 'tbsp', label: 'ช้อนโต๊ะ (15g)', factorToBase: 15 },
    { id: 'shot', label: 'ช็อต (18g espresso)', factorToBase: 18 },
    { id: 'oz', label: 'ออนซ์ (28.35g)', factorToBase: 28.35 }
  ],
  volume: [
    { id: 'ml', label: 'มล. (ml)', factorToBase: 1 },
    { id: 'pump', label: 'ปั๊ม (10ml)', factorToBase: 10 },
    { id: 'pump_large', label: 'ปั๊มใหญ่ (15ml)', factorToBase: 15 },
    { id: 'tsp_vol', label: 'ช้อนชา (5ml)', factorToBase: 5 },
    { id: 'tbsp_vol', label: 'ช้อนโต๊ะ (15ml)', factorToBase: 15 },
    { id: 'oz_vol', label: 'ออนซ์ (30ml)', factorToBase: 30 }
  ],
  count: [
    { id: 'pc', label: 'ใบ / ชิ้น', factorToBase: 1 },
    { id: 'scoop', label: 'ทัพพี (45g)', factorToBase: 1 }
  ]
};

export const INITIAL_INVENTORY_ITEMS = [
  {
    id: 'coffee_beans',
    name: 'เมล็ดกาแฟสดคั่วบด (Arabica Espresso Roast)',
    category: 'coffee',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (1 กก.)',
    basePerPrimary: 1000, // 1 ถุง = 1,000 กรัม
    defaultSubUnit: 'tsp',
    quantity: 3000,       // 3,000 กรัม (3 ถุง = 300 ช้อนชา)
    minAlert: 300,        // เตือนเมื่อเหลือน้อยกว่า 300 กรัม (30 ช้อนชา)
    costPerBase: 0.45,    // 0.45 ฿ / g
    costPerPrimary: 450   // 450 ฿ / ถุง 1 กก.
  },
  {
    id: 'fresh_milk',
    name: 'นมสดพาสเจอร์ไรส์ (Meiji Fresh Milk)',
    category: 'dairy',
    metricType: 'volume',
    baseMetricUnit: 'มล. (ml)',
    primaryUnit: 'แกลลอน (5 ลิตร)',
    basePerPrimary: 5000, // 1 แกลลอน = 5,000 มล.
    defaultSubUnit: 'ml',
    quantity: 15000,      // 15,000 มล. (3 แกลลอน)
    minAlert: 2000,       // เตือนเมื่อเหลือน้อยกว่า 2,000 มล.
    costPerBase: 0.08,
    costPerPrimary: 400
  },
  {
    id: 'sweet_milk',
    name: 'นมข้นหวาน / ไซรัปน้ำตาลเข้มข้น',
    category: 'dairy',
    metricType: 'volume',
    baseMetricUnit: 'มล. (ml)',
    primaryUnit: 'กระป๋อง (2 กก. / 1,500ml)',
    basePerPrimary: 1500,
    defaultSubUnit: 'pump',
    quantity: 4500,       // 4,500 มล. (3 กระป๋อง = 450 ปั๊ม)
    minAlert: 500,
    costPerBase: 0.15,
    costPerPrimary: 225
  },
  {
    id: 'tea_taiwan',
    name: 'ใบชาดำไต้หวันพรีเมียม (Assam Black Tea)',
    category: 'tea',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (500 กรัม)',
    basePerPrimary: 500,
    defaultSubUnit: 'tsp',
    quantity: 3000,       // 3,000 กรัม (6 ถุง)
    minAlert: 300,
    costPerBase: 0.40,
    costPerPrimary: 200
  },
  {
    id: 'tea_thai',
    name: 'ใบชาไทยต้นตำรับ (Traditional Thai Tea)',
    category: 'tea',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (400 กรัม)',
    basePerPrimary: 400,
    defaultSubUnit: 'tsp',
    quantity: 2000,       // 2,000 กรัม (5 ถุง)
    minAlert: 300,
    costPerBase: 0.35,
    costPerPrimary: 140
  },
  {
    id: 'matcha_powder',
    name: 'ผงมัทฉะเกียวโตอูจิแท้ 100% (Uji Matcha)',
    category: 'tea',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (500 กรัม)',
    basePerPrimary: 500,
    defaultSubUnit: 'tsp_small',
    quantity: 1000,       // 1,000 กรัม (2 ถุง)
    minAlert: 150,
    costPerBase: 1.70,
    costPerPrimary: 850
  },
  {
    id: 'cocoa_powder',
    name: 'ผงดาร์กโกโก้เข้มข้น 100% (Dutch Process)',
    category: 'cocoa',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (500 กรัม)',
    basePerPrimary: 500,
    defaultSubUnit: 'tsp',
    quantity: 1500,       // 1,500 กรัม (3 ถุง)
    minAlert: 200,
    costPerBase: 0.50,
    costPerPrimary: 250
  },
  {
    id: 'brown_sugar_syrup',
    name: 'ไซรัปบราวน์ชูการ์ลาวา (Okinawa Brown Sugar)',
    category: 'syrup',
    metricType: 'volume',
    baseMetricUnit: 'มล. (ml)',
    primaryUnit: 'ขวด (1,000 มล.)',
    basePerPrimary: 1000,
    defaultSubUnit: 'pump',
    quantity: 5000,       // 5,000 มล. (5 ขวด = 500 ปั๊ม)
    minAlert: 600,
    costPerBase: 0.18,
    costPerPrimary: 180
  },
  {
    id: 'fruit_syrup',
    name: 'ไซรัปผลไม้สกัดแท้ (Fruit Puree Syrup)',
    category: 'syrup',
    metricType: 'volume',
    baseMetricUnit: 'มล. (ml)',
    primaryUnit: 'ขวด (750 มล.)',
    basePerPrimary: 750,
    defaultSubUnit: 'pump_large',
    quantity: 3750,       // 3,750 มล. (5 ขวด)
    minAlert: 500,
    costPerBase: 0.20,
    costPerPrimary: 150
  },
  {
    id: 'soda_water',
    name: 'โซดาสิงห์ / น้ำโซดาสดชื่น',
    category: 'beverage',
    metricType: 'volume',
    baseMetricUnit: 'มล. (ml)',
    primaryUnit: 'ลัง (24 ขวด / 7,800ml)',
    basePerPrimary: 7800,
    defaultSubUnit: 'ml',
    quantity: 15600,      // 2 ลัง
    minAlert: 2000,
    costPerBase: 0.04,
    costPerPrimary: 312
  },
  {
    id: 'boba_pearls',
    name: 'เม็ดไข่มุกบราวน์ชูการ์เหนียวนุ่ม',
    category: 'topping',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (3 กก. / 3,000g)',
    basePerPrimary: 3000,
    defaultSubUnit: 'scoop',
    quantity: 9000,       // 3 ถุง (9,000 กรัม = ~200 ทัพพี)
    minAlert: 900,
    costPerBase: 0.07,
    costPerPrimary: 210
  },
  {
    id: 'crystal_jelly',
    name: 'บุกคริสตัลใส (Crystal Boba Jelly)',
    category: 'topping',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'ถุง (1 กก. / 1,000g)',
    basePerPrimary: 1000,
    defaultSubUnit: 'scoop',
    quantity: 4000,       // 4 ถุง
    minAlert: 600,
    costPerBase: 0.11,
    costPerPrimary: 110
  },
  {
    id: 'egg_pudding',
    name: 'พุดดิ้งไข่คัสตาร์ดนุ่มละมุน',
    category: 'topping',
    metricType: 'count',
    baseMetricUnit: 'ชิ้น',
    primaryUnit: 'กล่อง (20 ชิ้น)',
    basePerPrimary: 20,
    defaultSubUnit: 'pc',
    quantity: 60,         // 3 กล่อง
    minAlert: 10,
    costPerBase: 5.0,
    costPerPrimary: 100
  },
  {
    id: 'cheese_foam',
    name: 'ครีมชีสโฟมสดสูตรพิเศษ',
    category: 'topping',
    metricType: 'weight',
    baseMetricUnit: 'กรัม (g)',
    primaryUnit: 'โถผสม (1,200 กรัม)',
    basePerPrimary: 1200,
    defaultSubUnit: 'tbsp',
    quantity: 2400,       // 2 โถ
    minAlert: 400,
    costPerBase: 0.20,
    costPerPrimary: 240
  },
  {
    id: 'cup_16oz',
    name: 'แก้วพลาสติก 16 oz (Size M)',
    category: 'packaging',
    metricType: 'count',
    baseMetricUnit: 'ใบ',
    primaryUnit: 'ลัง (1,000 ใบ)',
    basePerPrimary: 1000,
    defaultSubUnit: 'pc',
    quantity: 1000,       // 1 ลัง
    minAlert: 100,
    costPerBase: 2.5,
    costPerPrimary: 2500
  },
  {
    id: 'cup_22oz',
    name: 'แก้วพลาสติก 22 oz (Size L)',
    category: 'packaging',
    metricType: 'count',
    baseMetricUnit: 'ใบ',
    primaryUnit: 'ลัง (1,000 ใบ)',
    basePerPrimary: 1000,
    defaultSubUnit: 'pc',
    quantity: 1000,       // 1 ลัง
    minAlert: 100,
    costPerBase: 3.2,
    costPerPrimary: 3200
  },
  {
    id: 'cup_lid',
    name: 'ฝาปิดแก้วทรงโดม / ฝายกดื่ม',
    category: 'packaging',
    metricType: 'count',
    baseMetricUnit: 'ชิ้น',
    primaryUnit: 'ลัง (2,000 ชิ้น)',
    basePerPrimary: 2000,
    defaultSubUnit: 'pc',
    quantity: 2000,       // 1 ลัง
    minAlert: 200,
    costPerBase: 0.8,
    costPerPrimary: 1600
  },
  {
    id: 'straw',
    name: 'หลอดดูดไข่มุกห่อฟิล์มแยกเส้น',
    category: 'packaging',
    metricType: 'count',
    baseMetricUnit: 'เส้น',
    primaryUnit: 'ห่อ (500 เส้น)',
    basePerPrimary: 500,
    defaultSubUnit: 'pc',
    quantity: 1500,       // 3 ห่อ
    minAlert: 200,
    costPerBase: 0.4,
    costPerPrimary: 200
  }
];

// Helper: Get units applicable for an item
export function getItemUnits(item) {
  if (!item) return [];
  const metric = item.metricType || (item.baseMetricUnit?.includes('ml') || item.baseMetricUnit?.includes('มล') ? 'volume' : item.baseMetricUnit?.includes('g') || item.baseMetricUnit?.includes('กรัม') ? 'weight' : 'count');
  const presets = PRESET_UNITS[metric] || PRESET_UNITS.weight;
  const list = [...presets];

  // Add primary packaging unit to the list
  if (item.primaryUnit && item.basePerPrimary) {
    list.push({
      id: 'primary',
      label: item.primaryUnit,
      factorToBase: item.basePerPrimary
    });
  }
  return list;
}

// Helper: Convert amount from chosen unit to base metric unit (g, ml, pc)
export function toBaseMetric(amount, unitId, item) {
  const units = getItemUnits(item);
  const found = units.find((u) => u.id === unitId);
  const factor = found?.factorToBase || 1;
  return Number(amount) * factor;
}

// Helper: Calculate rough equivalents for display (e.g. 20g -> ~2 ช้อนชา, ~1.3 ช้อนโต๊ะ)
export function getRoughEquivalents(baseAmount, item) {
  if (!item || !baseAmount) return '';
  const units = getItemUnits(item);
  const parts = [];

  units.forEach((u) => {
    if (u.id !== 'primary') {
      const converted = (baseAmount / u.factorToBase).toFixed(1).replace(/\.0$/, '');
      parts.push(`${converted} ${u.label}`);
    }
  });

  return parts.slice(0, 3).join(' • ');
}

// Helper: Display stock balance in human readable multi-unit string
export function formatMultiUnitStock(item) {
  if (!item) return '';
  const baseQty = Number(item.quantity) || 0;
  const basePerPrimary = item.basePerPrimary || 1;
  const primaryCount = (baseQty / basePerPrimary).toFixed(1).replace(/\.0$/, '');
  const primaryName = item.primaryUnit || 'หน่วยหลัก';
  const baseName = item.baseMetricUnit || 'หน่วย';

  // Calculate rough sub-unit equivalent (e.g. spoons)
  const defaultUnit = getItemUnits(item).find((u) => u.id === item.defaultSubUnit) || getItemUnits(item)[1];
  const subCount = defaultUnit ? Math.round(baseQty / defaultUnit.factorToBase) : null;
  const subName = defaultUnit ? defaultUnit.label : null;

  return {
    primaryText: `${primaryCount} ${primaryName}`,
    baseText: `${baseQty.toLocaleString()} ${baseName}`,
    equivalentText: subCount && subName ? `~${subCount.toLocaleString()} ${subName}` : ''
  };
}

// Default recipes for standard drinks (amounts in base metric units or specified units)
export const DEFAULT_RECIPES = {
  // Coffee items
  'cf-01': [
    { id: 'coffee_beans', amount: 20, unitId: 'g', baseAmount: 20 }, // 20g (2 ช้อนชา)
    { id: 'fresh_milk', amount: 60, unitId: 'ml', baseAmount: 60 },   // 60 ml
    { id: 'sweet_milk', amount: 15, unitId: 'ml', baseAmount: 15 }    // 15 ml (1.5 ปั๊ม)
  ],
  'cf-02': [
    { id: 'coffee_beans', amount: 20, unitId: 'g', baseAmount: 20 },
    { id: 'soda_water', amount: 120, unitId: 'ml', baseAmount: 120 },
    { id: 'fruit_syrup', amount: 30, unitId: 'ml', baseAmount: 30 }
  ],
  'cf-03': [
    { id: 'coffee_beans', amount: 20, unitId: 'g', baseAmount: 20 },
    { id: 'fresh_milk', amount: 70, unitId: 'ml', baseAmount: 70 },
    { id: 'brown_sugar_syrup', amount: 20, unitId: 'ml', baseAmount: 20 }
  ],
  'cf-04': [
    { id: 'coffee_beans', amount: 20, unitId: 'g', baseAmount: 20 },
    { id: 'cocoa_powder', amount: 6, unitId: 'g', baseAmount: 6 },
    { id: 'fresh_milk', amount: 60, unitId: 'ml', baseAmount: 60 },
    { id: 'sweet_milk', amount: 20, unitId: 'ml', baseAmount: 20 }
  ],

  // Milk Tea items
  'mt-01': [
    { id: 'tea_taiwan', amount: 16, unitId: 'g', baseAmount: 16 },    // 16g (2 ช้อนชา)
    { id: 'fresh_milk', amount: 50, unitId: 'ml', baseAmount: 50 },
    { id: 'sweet_milk', amount: 20, unitId: 'ml', baseAmount: 20 },
    { id: 'boba_pearls', amount: 45, unitId: 'g', baseAmount: 45 }    // 1 ทัพพี (45g)
  ],
  'mt-02': [
    { id: 'tea_thai', amount: 16, unitId: 'g', baseAmount: 16 },
    { id: 'fresh_milk', amount: 50, unitId: 'ml', baseAmount: 50 },
    { id: 'sweet_milk', amount: 25, unitId: 'ml', baseAmount: 25 }
  ],
  'mt-03': [
    { id: 'tea_taiwan', amount: 12, unitId: 'g', baseAmount: 12 },
    { id: 'fresh_milk', amount: 70, unitId: 'ml', baseAmount: 70 },
    { id: 'sweet_milk', amount: 20, unitId: 'ml', baseAmount: 20 }
  ],
  'mt-04': [
    { id: 'matcha_powder', amount: 8, unitId: 'g', baseAmount: 8 },
    { id: 'fresh_milk', amount: 80, unitId: 'ml', baseAmount: 80 },
    { id: 'sweet_milk', amount: 15, unitId: 'ml', baseAmount: 15 }
  ],
  'mt-05': [
    { id: 'tea_taiwan', amount: 16, unitId: 'g', baseAmount: 16 },
    { id: 'fresh_milk', amount: 60, unitId: 'ml', baseAmount: 60 },
    { id: 'sweet_milk', amount: 20, unitId: 'ml', baseAmount: 20 }
  ],

  // Fruit Tea items
  'ft-01': [
    { id: 'tea_taiwan', amount: 12, unitId: 'g', baseAmount: 12 },
    { id: 'fruit_syrup', amount: 35, unitId: 'ml', baseAmount: 35 },
    { id: 'soda_water', amount: 80, unitId: 'ml', baseAmount: 80 }
  ],
  'ft-02': [
    { id: 'tea_taiwan', amount: 12, unitId: 'g', baseAmount: 12 },
    { id: 'fruit_syrup', amount: 45, unitId: 'ml', baseAmount: 45 }
  ],
  'ft-03': [
    { id: 'tea_taiwan', amount: 12, unitId: 'g', baseAmount: 12 },
    { id: 'fruit_syrup', amount: 30, unitId: 'ml', baseAmount: 30 },
    { id: 'cheese_foam', amount: 30, unitId: 'g', baseAmount: 30 }
  ],

  // Cocoa & Milk
  'mc-01': [
    { id: 'cocoa_powder', amount: 25, unitId: 'g', baseAmount: 25 },
    { id: 'fresh_milk', amount: 80, unitId: 'ml', baseAmount: 80 },
    { id: 'sweet_milk', amount: 25, unitId: 'ml', baseAmount: 25 }
  ],
  'mc-02': [
    { id: 'fresh_milk', amount: 120, unitId: 'ml', baseAmount: 120 },
    { id: 'brown_sugar_syrup', amount: 25, unitId: 'ml', baseAmount: 25 },
    { id: 'boba_pearls', amount: 45, unitId: 'g', baseAmount: 45 }
  ],
  'mc-03': [
    { id: 'fresh_milk', amount: 100, unitId: 'ml', baseAmount: 100 },
    { id: 'sweet_milk', amount: 20, unitId: 'ml', baseAmount: 20 },
    { id: 'fruit_syrup', amount: 15, unitId: 'ml', baseAmount: 15 }
  ],

  // Soda items
  'sd-01': [
    { id: 'soda_water', amount: 150, unitId: 'ml', baseAmount: 150 },
    { id: 'fruit_syrup', amount: 35, unitId: 'ml', baseAmount: 35 }
  ],
  'sd-02': [
    { id: 'soda_water', amount: 150, unitId: 'ml', baseAmount: 150 },
    { id: 'fruit_syrup', amount: 35, unitId: 'ml', baseAmount: 35 }
  ],
  'sd-03': [
    { id: 'soda_water', amount: 150, unitId: 'ml', baseAmount: 150 },
    { id: 'fruit_syrup', amount: 35, unitId: 'ml', baseAmount: 35 }
  ]
};

// Calculate all required ingredients for an item configuration
export function calculateDrinkRecipe(item, customRecipes = {}) {
  const ingredients = [];
  const qty = Number(item.quantity) || 1;

  // 1. Packaging
  if (item.size === 'L') {
    ingredients.push({ id: 'cup_22oz', amount: 1 * qty });
  } else {
    ingredients.push({ id: 'cup_16oz', amount: 1 * qty });
  }
  ingredients.push({ id: 'cup_lid', amount: 1 * qty });
  ingredients.push({ id: 'straw', amount: 1 * qty });

  // 2. Base Recipe from matrix
  const recipeList = customRecipes[item.drinkId] || DEFAULT_RECIPES[item.drinkId] || [
    { id: 'tea_taiwan', amount: 16, baseAmount: 16 },
    { id: 'fresh_milk', amount: 50, baseAmount: 50 },
    { id: 'sweet_milk', amount: 20, baseAmount: 20 }
  ];

  const sizeMultiplier = item.size === 'L' ? 1.3 : 1.0;
  const sweetnessMultiplier = typeof item.sweetness === 'number' ? item.sweetness / 100 : 1.0;

  recipeList.forEach((r) => {
    const rawAmt = (r.baseAmount !== undefined ? r.baseAmount : r.amount) || 1;
    let amt = rawAmt * sizeMultiplier * qty;
    // Sweetness modifies sweet milk or syrup
    if (r.id === 'sweet_milk' || r.id === 'brown_sugar_syrup' || r.id === 'fruit_syrup') {
      amt = amt * sweetnessMultiplier;
    }
    amt = Math.round(amt * 100) / 100;
    ingredients.push({ id: r.id, amount: amt });
  });

  // 3. Toppings add-ons
  if (item.toppings && Array.isArray(item.toppings)) {
    item.toppings.forEach((top) => {
      if (top.id === 'boba') {
        ingredients.push({ id: 'boba_pearls', amount: 45 * qty });
      } else if (top.id === 'crystal') {
        ingredients.push({ id: 'crystal_jelly', amount: 40 * qty });
      } else if (top.id === 'pudding') {
        ingredients.push({ id: 'egg_pudding', amount: 1 * qty });
      } else if (top.id === 'cheese') {
        ingredients.push({ id: 'cheese_foam', amount: 30 * qty });
      }
    });
  }

  return ingredients;
}

// Check if a drink has sufficient stock in inventory
export function checkDrinkAvailability(drink, size = 'M', toppings = [], inventory = [], allowNegativeStock = true, customRecipes = {}) {
  if (allowNegativeStock) {
    return { available: true };
  }

  const dummyItem = {
    drinkId: drink.id,
    category: drink.category,
    size,
    sweetness: 100,
    toppings,
    quantity: 1
  };

  const required = calculateDrinkRecipe(dummyItem, customRecipes);

  for (const req of required) {
    const invItem = inventory.find((i) => i.id === req.id);
    if (!invItem || invItem.quantity < req.amount) {
      const unitLabel = invItem?.baseMetricUnit || invItem?.subUnit || invItem?.unit || 'หน่วย';
      return {
        available: false,
        missingItem: invItem
          ? `${invItem.name} (ขาดอีก ${(req.amount - invItem.quantity).toFixed(1)} ${unitLabel})`
          : 'วัตถุดิบไม่เพียงพอ'
      };
    }
  }

  return { available: true };
}
