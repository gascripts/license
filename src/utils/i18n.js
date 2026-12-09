/**
 * i18n.js
 * Multi-Language Dictionary & Translation Helper for IAM POS
 * Supports Thai (th - Default), English (en), and Chinese (zh)
 */

export const LANGUAGES = [
  { code: 'th', label: 'ภาษาไทย', short: 'TH', flag: '🇹🇭' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'zh', label: '中文', short: 'CN', flag: '🇨🇳' }
];

export const translations = {
  th: {
    // Navigation & Roles
    pos: 'POS',
    posFull: 'หน้าร้าน POS',
    orders: 'ออเดอร์',
    ordersFull: 'จอรับออเดอร์ & คิวชง',
    admin: 'แอดมิน',
    adminFull: 'ระบบแอดมิน',
    customerScreen: 'จอลูกค้า',
    table: 'โต๊ะ',
    branch: 'สาขา',
    mainBranch: 'สาขาหลัก',
    switchStore: 'สลับร้าน',
    online: 'ออนไลน์',
    offline: 'ออฟไลน์',

    // Tools & Actions
    menu: 'เมนู',
    search: 'ค้นหา',
    searchPlaceholder: 'ค้นหาเครื่องดื่มหรือเมนู...',
    installApp: 'ติดตั้งแอป',
    storeQr: 'QR ร้านค้า',
    theme: 'ธีมร้านค้า',
    darkLight: 'โหมดมืด / สว่าง',
    sound: 'เสียงเอฟเฟกต์',
    soundOn: 'เปิดอยู่',
    soundOff: 'ปิดอยู่',
    license: 'ลิขสิทธิ์',
    shiftReport: 'สรุปยอดขายกะ / วัน',
    fullscreen: 'เต็มหน้าจอ',
    exitFullscreen: 'ออกจากโหมดเต็มจอ',
    language: 'ภาษา',
    selectLanguage: 'เลือกภาษา',

    // Order Status & Kitchen
    kitchenTitle: 'จอจัดการออเดอร์ & คิวชง',
    kitchenSubtitle: 'สูตรส่วนผสมและจัดการสถานะออเดอร์',
    filterActive: 'กำลังทำ',
    filterReady: 'พร้อมรับ',
    filterAll: 'ทั้งหมด',
    emptyQueue: 'ไม่มีคิวชงค้างอยู่',
    emptyQueueDesc: 'เมื่อมีออเดอร์ใหม่จากหน้าร้านหรือออนไลน์ จะปรากฏที่นี่ทันที',
    orderNo: 'คิวที่',
    queueNo: 'คิว',
    statusPending: 'รอเริ่มชง',
    statusBrewing: 'กำลังชง',
    statusReady: 'พร้อมรับแล้ว',
    statusCompleted: 'เสร็จสิ้น',
    statusCancelled: 'ยกเลิกแล้ว',
    statusPendingPayment: '⏳ รอยืนยันสลิป',
    statusReadyTag: '🎉 พร้อมรับ',
    statusBrewingTag: 'กำลังชง...',
    statusCancelledTag: 'ยกเลิก',
    statusCompletedTag: 'ส่งมอบแล้ว',
    statusPendingBrew: 'รอเริ่มชง',
    btnStartBrew: 'เริ่มชง',
    btnReady: 'พร้อมรับ & เรียกคิว',
    btnComplete: 'ส่งมอบแล้ว',
    btnRecall: 'เรียกคิวซ้ำ',
    btnCancelOrder: 'ยกเลิกออเดอร์',
    verifySlipBtn: '✓ ยืนยันสลิป & ออกคิวชง',
    viewSlip: 'ดูรูปสลิป',
    slipNotFound: 'ยังไม่พบรูปสลิปในระบบ',
    orderSlip: 'สลิปโอนเงิน',
    slipVerified: '✅ ตรวจสอบสลิปแล้ว',
    slipAwaiting: '⏳ รอยืนยันยอดเงินก่อนออกคิว',
    noDrinksInOrder: 'ไม่มีรายการเครื่องดื่มในออเดอร์นี้',
    orderTotalAmount: 'ยอดรวมออเดอร์:',

    // Customer Portal Tabs
    homeTab: 'หน้าแรก',
    menuTab: 'เมนู',
    queueTab: 'คิว',
    queueFullTab: 'คิว & ประวัติ',
    memberTab: 'สมาชิก',
    cartTab: 'ตะกร้า',

    // Customer Portal Main View
    baristaStatus: 'สถานะบาริสต้า',
    openReady: 'เปิดบริการ พร้อมชง',
    estWait: 'เวลารอประมาณ',
    waitMinutes: '5 - 10 นาที (ชงสด)',
    memberRewardsCard: 'บัตรสะสมแต้มสมาชิก',
    viewPrivileges: 'ดูสิทธิพิเศษ',
    freeRegister: 'สมัครสมาชิกฟรี',
    howToCollectStamps: 'วิธีสะสมแต้ม',
    redeemRewards: 'แลกรับรางวัลฟรี',
    quickActions: 'การดำเนินการด่วน',
    categoriesTitle: 'หมวดหมู่เครื่องดื่ม',
    viewAllMenu: 'ดูเมนูทั้งหมด',
    activeQueues: 'คิวปัจจุบัน',
    myOrderHistory: 'ประวัติการสั่งซื้อ',
    vipPass: 'บัตรสมาชิก VIP',
    earnMoreStamps: 'สะสมอีก',
    cupsToFree: 'แก้ว รับฟรี 1 แก้ว!',
    stampCount: 'ดวง',
    recommendedMenu: 'เมนูแนะนำยอดฮิต',
    allMenu: 'เมนูทั้งหมด',
    drinksCount: 'รายการ',
    baht: '฿',
    customizeDrink: 'ปรับแต่งเครื่องดื่ม',
    addToCart: 'เพิ่มลงตะกร้า',
    cupSize: 'ขนาดแก้ว',
    sweetness: 'ระดับความหวาน',
    ice: 'ปริมาณน้ำแข็ง',
    toppings: 'ท็อปปิ้ง',
    notes: 'หมายเหตุเพิ่มเติม',
    notesPlaceholder: 'เช่น หวานน้อยพิเศษ, แยกน้ำแข็ง...',

    // Cart & Checkout
    yourCart: 'ตะกร้าของคุณ',
    cartEmpty: 'ยังไม่มีเครื่องดื่มในตะกร้า',
    cartEmptyDesc: 'เลือกเมนูที่ชอบเพื่อเพิ่มลงในตะกร้า',
    cups: 'แก้ว',
    totalCups: 'จำนวนแก้วรวม',
    subtotal: 'รวมยอดเงิน',
    orderTotal: 'ยอดชำระสุทธิ',
    autoPromo: 'โปรโมชั่นอัตโนมัติ',
    saveDiscount: 'ประหยัด',
    btnCheckout: 'สั่งซื้อ & ชำระเงิน',
    btnViewCart: 'ดูตะกร้า',
    btnClearCart: 'ล้างตะกร้า',
    cartDrawerTitle: 'ตะกร้าเครื่องดื่ม',
    placeOrder: 'ยืนยันสั่งซื้อ',

    // Cashier POS
    orderItems: 'รายการออเดอร์',
    holdBill: 'พักบิล',
    heldBills: 'บิลพัก',
    checkoutCashier: 'ชำระเงิน / ปิดบิล',
    noItemsInCart: 'ยังไม่มีรายการสั่ง',
    tapItemHint: 'แตะที่เมนูเพื่อเลือกขนาด ความหวาน และท็อปปิ้ง',

    // Categories
    cat_all: 'ทั้งหมด',
    cat_milktea: 'ชานมไข่มุก',
    cat_fruittea: 'ชาผลไม้ & ชาใส',
    cat_coffee: 'กาแฟสด',
    cat_cocoa: 'นมสด & โกโก้',
    cat_soda: 'อิตาเลียนโซดา',

    // Sizes
    size_M: 'แก้วกลาง (16 oz)',
    size_L: 'แก้วใหญ่ (22 oz)',

    // Sweetness
    sweet_0: 'ไม่หวานเลย (0%)',
    sweet_25: 'หวานน้อยมาก (25%)',
    sweet_50: 'หวาน 50%',
    sweet_100: 'หวานปกติ (100%)',
    sweet_125: 'หวานฉ่ำ (125%)',

    // Ice Levels
    ice_normal: 'น้ำแข็งปกติ',
    ice_less: 'น้ำแข็งน้อย',
    ice_none: 'ไม่ใส่น้ำแข็ง',
    ice_frappe: 'ปั่นละเอียด (+10฿)',

    // Toppings
    top_boba: 'ไข่มุกบราวน์ชูการ์',
    top_crystal: 'บุกคริสตัลใส',
    top_pudding: 'พุดดิ้งไข่คัสตาร์ด',
    top_cheese: 'ชีสโฟมเบิร์นไฟ',
    top_aloe: 'ว่านหางจระเข้กรุบ',
    top_popping: 'ป๊อปสตรอว์เบอร์รี่',

    // Badges
    badge_bestseller: 'ขายดี 🔥',
    badge_signature: 'ซิกเนเจอร์ 👑',
    badge_popular: 'ฮิตในวัยรุ่น 💜',
    badge_premium: 'พรีเมียม 🍃',
    badge_special: 'ลดพิเศษ',

    // Customer & Staff Auth / Login
    login: 'เข้าสู่ระบบ',
    logout: 'ออกจากระบบ',
    logoutConfirmTitle: 'ยืนยันออกจากระบบ',
    logoutConfirmDesc: 'ต้องการออกจากระบบและเปลี่ยนบทบาท หรือไม่?',
    confirm: 'ยืนยัน',
    cancel: 'ยกเลิก',
    close: 'ปิด',
    save: 'บันทึก',
    staffLoginTitle: 'เข้าสู่ระบบพนักงาน & ผู้จัดการร้าน',
    staffLoginSubtitle: 'ระบบรักษาความปลอดภัย IAM POS PRO',
    storeKeyLabel: 'Store License Key (รหัสร้านค้า)',
    usernameLabel: 'ชื่อผู้ใช้งาน (Username)',
    passwordLabel: 'รหัสผ่าน (Password)',
    forgotPassword: 'ลืมรหัสผ่านหรือ PIN?',
    deviceCode: 'รหัสเครื่องนี้ (Device ID)',
    customerPinLogin: 'เข้าสู่ระบบสมาชิก (PIN)',
    enterPin: 'กรอกรหัส PIN 4 หลัก',
    phoneLabel: 'เบอร์โทรศัพท์ (10 หลัก)',
    registerMember: 'สมัครสมาชิกใหม่',
    vipPoints: 'สะสมแต้ม 10 แก้ว ฟรี 1 แก้ว',
    points: 'แต้มสะสม',

    // Admin Navigation Groups & Tabs
    nav_sales: 'ยอดขาย & ออเดอร์',
    nav_sales_short: 'ยอดขาย',
    nav_catalog: 'สินค้า & สต็อก',
    nav_catalog_short: 'สินค้า/สต็อก',
    nav_marketing: 'การตลาด & สมาชิก',
    nav_marketing_short: 'การตลาด',
    nav_store: 'จัดการระบบร้าน',
    nav_store_short: 'ระบบร้าน',

    nav_dashboard: '📊 แดชบอร์ด & รายงาน',
    nav_dashboard_short: 'แดชบอร์ด',
    nav_orders: '🛍️ จัดการออเดอร์ & สลิป',
    nav_orders_short: 'ออเดอร์',
    nav_inventory: '📦 คลังสต็อก & วัตถุดิบ',
    nav_inventory_short: 'สต็อกวัตถุดิบ',
    nav_spoilage: '🗑️ บันทึกของเสีย & ตัดสต็อก (Wastage)',
    nav_spoilage_short: 'ของเสีย/ชงผิด',
    nav_menu: '🥤 เมนูเครื่องดื่ม & หมวดหมู่',
    nav_menu_short: 'เมนูสินค้า',
    nav_drink_options: '⚙️ ตัวเลือกเครื่องดื่ม',
    nav_drink_options_short: 'แก้ว/หวาน/ท็อปปิ้ง',
    nav_promotions: '✨ โปรโมชั่น & ป๊อปอัป',
    nav_promotions_short: 'โปรโมชั่น',
    nav_member_tiers: '👑 ระดับสมาชิก (Tier)',
    nav_member_tiers_short: 'ระดับสมาชิก',
    nav_branches: '🏪 สาขา & ข้อมูลติดต่อ',
    nav_branches_short: 'สาขา',
    nav_staff: '👥 ผู้ใช้ & สิทธิ์พนักงาน',
    nav_staff_short: 'พนักงาน',
    nav_qr_share: '💳 จัดการบัญชีรับเงิน & QR',
    nav_qr_share_short: 'บัญชี & QR',
    nav_resets: '🛡️ คำขอรีเซ็ต PIN',
    nav_resets_short: 'รีเซ็ต PIN',

    // Admin Common Headers & Controls
    adminHub: 'ADMIN HUB',
    adminSubtitle: 'สูตรชง, คลังสต็อก, หมวดหมู่สินค้า, สาขา และผู้ใช้งาน',
    allMenusDrawer: 'เมนูทั้งหมด',
    exportExcel: 'ส่งออกไฟล์ Excel (CSV)',
    printPdf: 'พิมพ์รายงาน / PDF',
    periodLabel: 'ช่วงเวลา:',
    periodToday: 'วันนี้',
    periodWeek: '7 วันล่าสุด',
    periodMonth: 'เดือนนี้',
    periodYear: 'ปีนี้',
    periodAll: 'ทั้งหมด',
    branchLabel: 'สาขา:',
    allBranches: 'ทุกสาขา',
    backToPos: 'กลับไปหน้าขายหน้าร้าน (POS)',
    cashierNotice: 'บัญชีแคชเชียร์มีสิทธิ์ทำรายการขายหน้าร้าน (POS) เท่านั้น ไม่สามารถเพิ่ม ลบ หรือแก้ไขข้อมูลใดๆ ในระบบหลังร้านได้',
    cashierRestrictedTitle: 'พื้นที่เฉพาะผู้ดูแลระบบและเจ้าของร้าน',

    // Kitchen & Order Extras
    pickupImmediate: 'รับทันที',
    note: 'โน้ต',
    recipeBreakdown: 'สัดส่วนสูตรผสม (หักสต็อก)',
    chatWithCustomer: 'แชทกับลูกค้า',
    confirmCancelOrder: 'ยืนยันการยกเลิกออเดอร์',
    cancelThisOrder: 'ยกเลิกออเดอร์นี้',
    customerChatTitle: 'แชทติดต่อลูกค้า',
    customerChatDesc: 'ส่งข้อความแจ้งเตือนหรือตอบคำถามลูกค้า',
    noChatHistory: 'ยังไม่มีประวัติการส่งข้อความกับลูกค้ารายนี้',
    typeChatPlaceholder: 'พิมพ์ข้อความตอบกลับลูกค้า...',
    inspectSlipTitle: 'ตรวจสอบสลิปโอนเงิน',
    customer: 'ลูกค้า',
    amountToPay: 'ยอดที่ต้องชำระ:',
    slipStatus: 'สถานะสลิป:',
    slipConfirmed: '✅ ตรวจสอบแล้ว',
    slipPending: '⏳ รอยืนยันยอดเงิน',
    confirmSlipAndQueue: '✓ ยืนยันสลิปถูกต้อง & ออกคิวทันที',
    closeWindow: 'ปิดหน้าต่าง',
    confirmCancelTitle: 'ยืนยันการยกเลิกออเดอร์',
    confirmCancelMessage: 'ต้องการยกเลิกออเดอร์นี้หรือไม่?',
    confirmCancelYes: 'ยืนยันยกเลิก',
    confirmCancelNo: 'เก็บไว้'
  },

  en: {
    // Navigation & Roles
    pos: 'POS',
    posFull: 'POS Cashier',
    orders: 'Orders',
    ordersFull: 'Kitchen Orders & Queue',
    admin: 'Admin',
    adminFull: 'Admin Portal',
    customerScreen: 'Customer View',
    table: 'Table',
    branch: 'Branch',
    mainBranch: 'Main Branch',
    switchStore: 'Switch Store',
    online: 'Online',
    offline: 'Offline',

    // Tools & Actions
    menu: 'Menu',
    search: 'Search',
    searchPlaceholder: 'Search drinks or menu items...',
    installApp: 'Install App',
    storeQr: 'Store QR',
    theme: 'Theme',
    darkLight: 'Dark / Light',
    sound: 'Sound Effects',
    soundOn: 'On',
    soundOff: 'Off',
    license: 'License',
    shiftReport: 'Shift Sales Report',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    language: 'Language',
    selectLanguage: 'Select Language',

    // Order Status & Kitchen
    kitchenTitle: 'Order & Brewing Queue Display',
    kitchenSubtitle: 'Drink recipes and live order management',
    filterActive: 'In Progress',
    filterReady: 'Ready',
    filterAll: 'All',
    emptyQueue: 'No Pending Orders',
    emptyQueueDesc: 'New orders from cashier or online will appear here in real time.',
    orderNo: 'Order #',
    queueNo: 'Queue',
    statusPending: 'Awaiting',
    statusBrewing: 'Brewing',
    statusReady: 'Ready for Pickup',
    statusCompleted: 'Completed',
    statusCancelled: 'Cancelled',
    statusPendingPayment: '⏳ Awaiting Slip Verification',
    statusReadyTag: '🎉 Ready',
    statusBrewingTag: 'Brewing...',
    statusCancelledTag: 'Cancelled',
    statusCompletedTag: 'Delivered',
    statusPendingBrew: 'Waiting',
    btnStartBrew: 'Start Brewing',
    btnReady: 'Ready & Call',
    btnComplete: 'Delivered',
    btnRecall: 'Recall Queue',
    btnCancelOrder: 'Cancel Order',
    verifySlipBtn: '✓ Verify Slip & Queue',
    viewSlip: 'View Slip',
    slipNotFound: 'No slip uploaded yet',
    orderSlip: 'Transfer Slip',
    slipVerified: '✅ Slip Verified',
    slipAwaiting: '⏳ Awaiting Slip Verification',
    noDrinksInOrder: 'No drink items in this order',
    orderTotalAmount: 'Order Total:',

    // Customer Portal Tabs
    homeTab: 'Home',
    menuTab: 'Menu',
    queueTab: 'Queue',
    queueFullTab: 'Queue & History',
    memberTab: 'Member',
    cartTab: 'Cart',

    // Customer Portal Main View
    baristaStatus: 'Barista Status',
    openReady: 'Open & Ready to Brew',
    estWait: 'Est. Wait Time',
    waitMinutes: '5 - 10 mins (Fresh)',
    memberRewardsCard: 'VIP Rewards Card',
    viewPrivileges: 'View Perks',
    freeRegister: 'Sign Up Free',
    howToCollectStamps: 'How to Earn Stamps',
    redeemRewards: 'Redeem Free Rewards',
    quickActions: 'Quick Actions',
    categoriesTitle: 'Drink Categories',
    viewAllMenu: 'View All Drinks',
    activeQueues: 'Active Orders',
    myOrderHistory: 'Order History',
    vipPass: 'VIP Member Pass',
    earnMoreStamps: 'Earn',
    cupsToFree: 'more cups for 1 free drink!',
    stampCount: 'stamps',
    recommendedMenu: 'Popular Recommendations',
    allMenu: 'All Drinks',
    drinksCount: 'items',
    baht: 'THB',
    customizeDrink: 'Customize Drink',
    addToCart: 'Add to Cart',
    cupSize: 'Cup Size',
    sweetness: 'Sweetness',
    ice: 'Ice Level',
    toppings: 'Toppings',
    notes: 'Order Notes',
    notesPlaceholder: 'e.g. less sweet, separate ice...',

    // Cart & Checkout
    yourCart: 'Your Cart',
    cartEmpty: 'Your cart is empty',
    cartEmptyDesc: 'Choose drinks from the menu to add to cart.',
    cups: 'cups',
    totalCups: 'Total Cups',
    subtotal: 'Subtotal',
    orderTotal: 'Order Total',
    autoPromo: 'Auto Promo',
    saveDiscount: 'Save',
    btnCheckout: 'Checkout & Pay',
    btnViewCart: 'View Cart',
    btnClearCart: 'Clear Cart',
    cartDrawerTitle: 'Your Drinks Cart',
    placeOrder: 'Place Order',

    // Cashier POS
    orderItems: 'Order Items',
    holdBill: 'Hold Bill',
    heldBills: 'Held Bills',
    checkoutCashier: 'Checkout & Pay',
    noItemsInCart: 'No items in cart',
    tapItemHint: 'Tap an item to customize size, sweetness, and toppings',

    // Categories
    cat_all: 'All Drinks',
    cat_milktea: 'Milk Tea & Boba',
    cat_fruittea: 'Fruit Tea',
    cat_coffee: 'Specialty Coffee',
    cat_cocoa: 'Signature Milk & Cocoa',
    cat_soda: 'Sparkling Soda',

    // Sizes
    size_M: 'Medium (16 oz)',
    size_L: 'Large (22 oz)',

    // Sweetness
    sweet_0: 'No Sugar (0%)',
    sweet_25: 'Less Sweet (25%)',
    sweet_50: 'Half Sweet (50%)',
    sweet_100: 'Regular Sweet (100%)',
    sweet_125: 'Extra Sweet (125%)',

    // Ice Levels
    ice_normal: 'Regular Ice',
    ice_less: 'Less Ice',
    ice_none: 'No Ice',
    ice_frappe: 'Blended Frappe (+10฿)',

    // Toppings
    top_boba: 'Brown Sugar Boba',
    top_crystal: 'Crystal Jelly',
    top_pudding: 'Egg Pudding',
    top_cheese: 'Torched Cheese Foam',
    top_aloe: 'Aloe Vera',
    top_popping: 'Strawberry Popping',

    // Badges
    badge_bestseller: 'Best Seller 🔥',
    badge_signature: 'Signature 👑',
    badge_popular: 'Popular 💜',
    badge_premium: 'Premium 🍃',
    badge_special: 'Special Sale',

    // Customer & Staff Auth / Login
    login: 'Log In',
    logout: 'Log Out',
    logoutConfirmTitle: 'Confirm Logout',
    logoutConfirmDesc: 'Are you sure you want to log out or switch role?',
    confirm: 'Confirm',
    cancel: 'Cancel',
    close: 'Close',
    save: 'Save',
    staffLoginTitle: 'Staff & Manager Login',
    staffLoginSubtitle: 'IAM POS PRO Security Gate',
    storeKeyLabel: 'Store License Key',
    usernameLabel: 'Username',
    passwordLabel: 'Password',
    forgotPassword: 'Forgot password or PIN?',
    deviceCode: 'Device ID',
    customerPinLogin: 'Member Login (PIN)',
    enterPin: 'Enter 4-digit PIN',
    phoneLabel: 'Phone Number (10 digits)',
    registerMember: 'Register Member',
    vipPoints: 'Earn 10 cups, get 1 free',
    points: 'Points',

    // Admin Navigation Groups & Tabs
    nav_sales: 'Sales & Orders',
    nav_sales_short: 'Sales',
    nav_catalog: 'Catalog & Stock',
    nav_catalog_short: 'Catalog',
    nav_marketing: 'Marketing & Members',
    nav_marketing_short: 'Marketing',
    nav_store: 'Store System',
    nav_store_short: 'Store',

    nav_dashboard: '📊 Dashboard & Reports',
    nav_dashboard_short: 'Dashboard',
    nav_orders: '🛍️ Orders & Slips',
    nav_orders_short: 'Orders',
    nav_inventory: '📦 Inventory & Stock',
    nav_inventory_short: 'Inventory',
    nav_spoilage: '🗑️ Wastage & Spoilage',
    nav_spoilage_short: 'Wastage',
    nav_menu: '🥤 Drink Menu & Categories',
    nav_menu_short: 'Drinks',
    nav_drink_options: '⚙️ Drink Modifiers',
    nav_drink_options_short: 'Modifiers',
    nav_promotions: '✨ Promotions & Popups',
    nav_promotions_short: 'Promotions',
    nav_member_tiers: '👑 Member Tiers',
    nav_member_tiers_short: 'Tiers',
    nav_branches: '🏪 Branches & Contacts',
    nav_branches_short: 'Branches',
    nav_staff: '👥 Users & Permissions',
    nav_staff_short: 'Staff',
    nav_qr_share: '💳 Payment Accounts & QR',
    nav_qr_share_short: 'Payment QR',
    nav_resets: '🛡️ PIN Reset Requests',
    nav_resets_short: 'PIN Resets',

    // Admin Common Headers & Controls
    adminHub: 'ADMIN HUB',
    adminSubtitle: 'Drink recipes, inventory, menu categories, branches & staff',
    allMenusDrawer: 'All Navigation',
    exportExcel: 'Export Excel (CSV)',
    printPdf: 'Print / Save PDF',
    periodLabel: 'Time Period:',
    periodToday: 'Today',
    periodWeek: 'Last 7 Days',
    periodMonth: 'This Month',
    periodYear: 'This Year',
    periodAll: 'All Time',
    branchLabel: 'Branch:',
    allBranches: 'All Branches',
    backToPos: 'Back to POS Cashier',
    cashierNotice: 'Cashier accounts have permissions for sales POS only and cannot edit backend settings.',
    cashierRestrictedTitle: 'Manager & Administrator Access Only',

    // Kitchen & Order Extras
    pickupImmediate: 'Immediate pickup',
    note: 'Note',
    recipeBreakdown: 'Barista Recipe Breakdown (Deductions)',
    chatWithCustomer: 'Chat with customer',
    confirmCancelOrder: 'Confirm Order Cancellation',
    cancelThisOrder: 'Cancel this order',
    customerChatTitle: 'Customer Chat',
    customerChatDesc: 'Send notifications or answer customer questions',
    noChatHistory: 'No message history with this customer yet',
    typeChatPlaceholder: 'Type a message to customer...',
    inspectSlipTitle: 'Inspect Bank Transfer Slip',
    customer: 'Customer',
    amountToPay: 'Amount Due:',
    slipStatus: 'Slip Status:',
    slipConfirmed: '✅ Verified',
    slipPending: '⏳ Awaiting verification',
    confirmSlipAndQueue: '✓ Confirm Slip & Issue Queue',
    closeWindow: 'Close',
    confirmCancelTitle: 'Confirm Cancel Order',
    confirmCancelMessage: 'Are you sure you want to cancel this order?',
    confirmCancelYes: 'Cancel Order',
    confirmCancelNo: 'Keep Order'
  },

  zh: {
    // Navigation & Roles
    pos: '收银 POS',
    posFull: '前台收银 POS',
    orders: '订单',
    ordersFull: '出单与制作大屏',
    admin: '管理后台',
    adminFull: '管理员系统',
    customerScreen: '顾客界面',
    table: '桌号',
    branch: '门店分店',
    mainBranch: '总店',
    switchStore: '切换店铺',
    online: '在线',
    offline: '离线',

    // Tools & Actions
    menu: '菜单',
    search: '搜索',
    searchPlaceholder: '搜索饮品或餐品...',
    installApp: '安装应用',
    storeQr: '店铺二维码',
    theme: '主题配色',
    darkLight: '深色 / 浅色',
    sound: '音效提示',
    soundOn: '开启',
    soundOff: '关闭',
    license: '授权许可',
    shiftReport: '当班/当日销售汇总',
    fullscreen: '全屏模式',
    exitFullscreen: '退出全屏',
    language: '语言 (Language)',
    selectLanguage: '选择语言',

    // Order Status & Kitchen
    kitchenTitle: '订单制作与叫号看板',
    kitchenSubtitle: '配方明细与订单状态实时管理',
    filterActive: '制作中',
    filterReady: '待取餐',
    filterAll: '全部订单',
    emptyQueue: '当前无待制作订单',
    emptyQueueDesc: '前台或顾客下单后将立即在此呈现。',
    orderNo: '单号',
    queueNo: '取号码',
    statusPending: '待开始',
    statusBrewing: '调制中',
    statusReady: '请取餐',
    statusCompleted: '已完成',
    statusCancelled: '已取消',
    statusPendingPayment: '⏳ 待核验转账凭证',
    statusReadyTag: '🎉 请取餐',
    statusBrewingTag: '调制中...',
    statusCancelledTag: '已取消',
    statusCompletedTag: '已交付',
    statusPendingBrew: '待制作',
    btnStartBrew: '开始制作',
    btnReady: '制作完成并叫号',
    btnComplete: '完成交付',
    btnRecall: '重新叫号',
    btnCancelOrder: '取消订单',
    verifySlipBtn: '✓ 核验凭证并排号',
    viewSlip: '查看转账凭证',
    slipNotFound: '暂未上传凭证',
    orderSlip: '转账凭证',
    slipVerified: '✅ 凭证已核验',
    slipAwaiting: '⏳ 确认金额后再排号',
    noDrinksInOrder: '此单无饮品明细',
    orderTotalAmount: '订单总计:',

    // Customer Portal Tabs
    homeTab: '首页',
    menuTab: '点餐',
    queueTab: '订单进度',
    queueFullTab: '进度与历史',
    memberTab: '会员中心',
    cartTab: '购物车',

    // Customer Portal Main View
    baristaStatus: '调制台状态',
    openReady: '营业中 现调现做',
    estWait: '预计出餐时间',
    waitMinutes: '5 - 10 分钟 (现制)',
    memberRewardsCard: 'VIP 会员集点卡',
    viewPrivileges: '查看会员权益',
    freeRegister: '免费入会',
    howToCollectStamps: '集点规则',
    redeemRewards: '兑换免单奖励',
    quickActions: '快捷操作',
    categoriesTitle: '饮品分类',
    viewAllMenu: '查看全部菜单',
    activeQueues: '进行中订单',
    myOrderHistory: '历史订单',
    vipPass: 'VIP 会员通行证',
    earnMoreStamps: '再集',
    cupsToFree: '杯即可免费获得1杯!',
    stampCount: '点',
    recommendedMenu: '店长精选推荐',
    allMenu: '全部饮品',
    drinksCount: '款饮品',
    baht: '元',
    customizeDrink: '自定义饮品规格',
    addToCart: '加入购物车',
    cupSize: '杯型规格',
    sweetness: '甜度选择',
    ice: '冰量选择',
    toppings: '加料配料',
    notes: '备注要求',
    notesPlaceholder: '如：微糖少冰、冰块分装等...',

    // Cart & Checkout
    yourCart: '我的购物车',
    cartEmpty: '购物车空空如也',
    cartEmptyDesc: '挑选喜爱的饮品加入购物车吧。',
    cups: '杯',
    totalCups: '杯数合计',
    subtotal: '小计',
    orderTotal: '应付金额',
    autoPromo: '自动满减',
    saveDiscount: '已省',
    btnCheckout: '立即下单支付',
    btnViewCart: '查看购物车',
    btnClearCart: '清空购物车',
    cartDrawerTitle: '已选饮品购物车',
    placeOrder: '确认下单',

    // Cashier POS
    orderItems: '订单明细',
    holdBill: '挂单',
    heldBills: '挂单列表',
    checkoutCashier: '结算买单',
    noItemsInCart: '暂无点单明细',
    tapItemHint: '点击餐品可自选规格、甜度与加料',

    // Categories
    cat_all: '全部饮品',
    cat_milktea: '珍珠奶茶',
    cat_fruittea: '鲜果茶饮',
    cat_coffee: '现磨咖啡',
    cat_cocoa: '鲜奶与可可',
    cat_soda: '气泡苏打',

    // Sizes
    size_M: '中杯 (16 oz)',
    size_L: '大杯 (22 oz)',

    // Sweetness
    sweet_0: '不加糖 (0%)',
    sweet_25: '微糖 (25%)',
    sweet_50: '半糖 (50%)',
    sweet_100: '标准甜 (100%)',
    sweet_125: '多糖 (125%)',

    // Ice Levels
    ice_normal: '正常冰',
    ice_less: '少冰',
    ice_none: '去冰',
    ice_frappe: '绵绵冰沙 (+10฿)',

    // Toppings
    top_boba: '黑糖珍珠',
    top_crystal: '白玉水晶波霸',
    top_pudding: '鸡蛋布丁',
    top_cheese: '炙烤芝士奶盖',
    top_aloe: '清脆芦荟粒',
    top_popping: '草莓爆爆珠',

    // Badges
    badge_bestseller: '热销 🔥',
    badge_signature: '招牌 👑',
    badge_popular: '人气 💜',
    badge_premium: '甄选 🍃',
    badge_special: '特惠折扣',

    // Customer & Staff Auth / Login
    login: '登录',
    logout: '退出登录',
    logoutConfirmTitle: '确认退出',
    logoutConfirmDesc: '确定要退出当前账号并切换身份吗？',
    confirm: '确认',
    cancel: '取消',
    close: '关闭',
    save: '保存',
    staffLoginTitle: '员工与店长登录',
    staffLoginSubtitle: 'IAM POS PRO 安全门禁',
    storeKeyLabel: '店铺授权密钥 (Store Key)',
    usernameLabel: '用户名',
    passwordLabel: '密码',
    forgotPassword: '忘记密码或 PIN 码？',
    deviceCode: '设备识别码 (Device ID)',
    customerPinLogin: '会员快速登录 (PIN)',
    enterPin: '输入4位数字 PIN',
    phoneLabel: '手机号码 (10位)',
    registerMember: '注册新会员',
    vipPoints: '积满10杯赠送1杯',
    points: '积分',

    // Admin Navigation Groups & Tabs
    nav_sales: '销售与订单',
    nav_sales_short: '销售',
    nav_catalog: '商品与库存',
    nav_catalog_short: '商品/库存',
    nav_marketing: '营销与会员',
    nav_marketing_short: '营销',
    nav_store: '门店与系统',
    nav_store_short: '门店系统',

    nav_dashboard: '📊 销售大屏与报表',
    nav_dashboard_short: '数据大屏',
    nav_orders: '🛍️ 订单与凭证核验',
    nav_orders_short: '订单列表',
    nav_inventory: '📦 原料库存与盘点',
    nav_inventory_short: '原料库存',
    nav_spoilage: '🗑️ 损耗与报废记录 (Wastage)',
    nav_spoilage_short: '损耗报废',
    nav_menu: '🥤 饮品菜单与分类',
    nav_menu_short: '菜单管理',
    nav_drink_options: '⚙️ 杯型/甜度/加料规格',
    nav_drink_options_short: '规格加料',
    nav_promotions: '✨ 促销活动与弹窗',
    nav_promotions_short: '促销活动',
    nav_member_tiers: '👑 会员等级权益 (Tier)',
    nav_member_tiers_short: '会员等级',
    nav_branches: '🏪 分店与联系方式',
    nav_branches_short: '分店管理',
    nav_staff: '👥 员工账号与权限',
    nav_staff_short: '员工权限',
    nav_qr_share: '💳 收款账户与二维码',
    nav_qr_share_short: '收款账户',
    nav_resets: '🛡️ PIN 码重置申请',
    nav_resets_short: '重置 PIN',

    // Admin Common Headers & Controls
    adminHub: '管理中枢 HUB',
    adminSubtitle: '调制配方、库存盘点、菜单分类、分店管理与员工权限',
    allMenusDrawer: '全部功能菜单',
    exportExcel: '导出 Excel (CSV)',
    printPdf: '打印报表 / 导出 PDF',
    periodLabel: '统计时间:',
    periodToday: '今日',
    periodWeek: '近 7 天',
    periodMonth: '本月',
    periodYear: '本年',
    periodAll: '全部时间',
    branchLabel: '分店:',
    allBranches: '所有分店',
    backToPos: '返回前台收银 (POS)',
    cashierNotice: '收银员账号仅具备前台销售开单权限，无法新增、删除或修改后台任何业务数据。',
    cashierRestrictedTitle: '管理员与店长专属受限区域',

    // Kitchen & Order Extras
    pickupImmediate: '立即取餐',
    note: '备注',
    recipeBreakdown: '原料消耗与配方比例 (自动扣库存)',
    chatWithCustomer: '联系顾客',
    confirmCancelOrder: '确认取消订单',
    cancelThisOrder: '取消此订单',
    customerChatTitle: '顾客即时沟通',
    customerChatDesc: '发送出餐提醒或解答顾客疑问',
    noChatHistory: '暂无与该顾客的历史沟通记录',
    typeChatPlaceholder: '输入回复顾客的内容...',
    inspectSlipTitle: '核对转账凭证',
    customer: '顾客',
    amountToPay: '应付金额:',
    slipStatus: '凭证状态:',
    slipConfirmed: '✅ 已核验',
    slipPending: '⏳ 待核对金额',
    confirmSlipAndQueue: '✓ 确认凭证有效并立即出号',
    closeWindow: '关闭窗口',
    confirmCancelTitle: '确认取消订单',
    confirmCancelMessage: '确定要取消该订单吗？',
    confirmCancelYes: '确认取消',
    confirmCancelNo: '保留订单'
  }
};

/**
 * Returns a translated string for the given key and language code.
 * Falls back to Thai ('th') or English ('en') if translation is missing.
 */
export function getTranslation(key, lang = 'th') {
  const currentLang = translations[lang] || translations.th;
  if (currentLang && currentLang[key] !== undefined) {
    return currentLang[key];
  }
  return translations.en?.[key] || translations.th?.[key] || key;
}

/**
 * Translate category name dynamically
 */
export function getCategoryName(cat, lang = 'th') {
  if (!cat) return '';
  const key = `cat_${cat.id}`;
  if (translations[lang] && translations[lang][key]) {
    return translations[lang][key];
  }
  if (lang === 'en' && cat.nameEn) return cat.nameEn;
  if (lang === 'zh') {
    const zhMap = {
      all: '全部饮品',
      milktea: '珍珠奶茶',
      fruittea: '鲜果茶饮',
      coffee: '现磨咖啡',
      cocoa: '鲜奶与可可',
      soda: '气泡苏打'
    };
    if (zhMap[cat.id]) return zhMap[cat.id];
  }
  return cat.name || cat.nameEn || '';
}

/**
 * Translate drink / menu item name dynamically
 */
const ZH_DRINK_NAMES = {
  'mt-01': '黑糖珍珠鲜奶茶',
  'mt-02': '泰式皇家奶茶',
  'mt-03': '香芋奶茶',
  'mt-04': '京都宇治抹茶拿铁',
  'mt-05': '茉莉奶绿',
  'ft-01': '满杯百香果绿茶',
  'ft-02': '蜂蜜柠檬绿茶',
  'ft-03': '桃香四季春',
  'cf-01': '古法浓缩冰咖啡',
  'cf-02': '泰式传统黑咖啡',
  'cf-03': '香草生椰拿铁',
  'ck-01': '浓郁生巧可可',
  'ck-02': '粉红草莓牛乳',
  'ck-03': '焦糖烤布蕾鲜奶',
  'sd-01': '蓝柑气泡饮',
  'sd-02': '红石榴气泡饮'
};

export function getMenuItemName(item, lang = 'th') {
  if (!item) return '';
  if (lang === 'en') {
    return item.nameEn || item.name;
  }
  if (lang === 'zh') {
    if (item.id && ZH_DRINK_NAMES[item.id]) {
      return ZH_DRINK_NAMES[item.id];
    }
    return item.nameEn || item.name;
  }
  return item.name;
}

/**
 * Translate drink badge dynamically
 */
export function getBadgeName(badge, lang = 'th') {
  if (!badge) return '';
  if (lang === 'th') return badge;
  if (badge.includes('ขายดี')) return lang === 'zh' ? '热销 🔥' : 'Best Seller 🔥';
  if (badge.includes('ซิกเนเจอร์')) return lang === 'zh' ? '招牌 👑' : 'Signature 👑';
  if (badge.includes('ฮิตในวัยรุ่น')) return lang === 'zh' ? '人气 💜' : 'Popular 💜';
  if (badge.includes('พรีเมียม')) return lang === 'zh' ? '甄选 🍃' : 'Premium 🍃';
  if (badge.includes('ลดพิเศษ')) return lang === 'zh' ? '特惠折扣' : 'Special Sale';
  return badge;
}

/**
 * Translate ice level dynamically
 */
export function getIceLevelName(ice, lang = 'th') {
  if (!ice) return '';
  if (typeof ice !== 'string') ice = ice.name || ice.label || String(ice);
  if (ice.includes('ปกติ') || ice.toLowerCase().includes('normal')) {
    return getTranslation('ice_normal', lang);
  }
  if (ice.includes('น้อย') || ice.toLowerCase().includes('less')) {
    return getTranslation('ice_less', lang);
  }
  if (ice.includes('ไม่ใส่') || ice.toLowerCase().includes('none')) {
    return getTranslation('ice_none', lang);
  }
  if (ice.includes('ปั่น') || ice.toLowerCase().includes('frappe')) {
    return getTranslation('ice_frappe', lang);
  }
  return ice;
}

