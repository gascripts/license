// Multi-Branch Management with Detailed Contact & Payment Information

export const INITIAL_BRANCHES = [
  {
    id: 'br-01',
    code: 'BKK-SQ1',
    name: 'สาขา 1: สยามสแควร์วัน (Flagship)',
    address: 'ชั้น 1 Siam Square One, ถ.พระราม 1, แขวงปทุมวัน, เขตปทุมวัน, กรุงเทพฯ 10330',
    phone: '02-123-4567',
    lineId: '@iampos-sq1',
    manager: 'คุณแพรว',
    managerPhone: '089-111-2222',
    openingHours: '09:00 - 21:30 น. (เปิดทุกวัน)',
    isUnlocked: true,
    licenseKeyUsed: 'SQ1FL-AG99X-82KLP-9V3MT-74CRW',
    dailyTarget: 15000,
    // ช่องทางการรับชำระเงินเฉพาะสาขา 1
    paymentType: 'both', // 'promptpay' | 'bank' | 'both'
    promptPayType: 'phone', // 'phone' | 'citizenId'
    promptPayId: '0812345678',
    promptPayName: 'ร้านชาสยาม Siam Tea (สาขา 1 สยาม)',
    bankName: 'กสิกรไทย (KBANK)',
    bankAccountNo: '012-3-45678-9',
    bankAccountName: 'บจก. สยาม ที แอนด์ คอฟฟี่'
  },
  {
    id: 'br-02',
    code: 'BKK-CLP',
    name: 'สาขา 2: เซ็นทรัลลาดพร้าว ชั้น G',
    address: 'โซน Food Park หน้า Tops Supermarket เซ็นทรัลลาดพร้าว, จตุจักร, กรุงเทพฯ 10900',
    phone: '02-987-6543',
    lineId: '@iampos-clp',
    manager: 'คุณบอส',
    managerPhone: '081-333-4444',
    openingHours: '10:00 - 21:00 น. (ตามเวลาห้าง)',
    isUnlocked: true,
    licenseKeyUsed: 'CLP02-FOODP-ARK99-73MVT-94PLR',
    dailyTarget: 12000,
    // ช่องทางการรับชำระเงินเฉพาะสาขา 2
    paymentType: 'both',
    promptPayType: 'phone',
    promptPayId: '0823456789',
    promptPayName: 'ร้านชาสยาม Siam Tea (สาขา 2 ลาดพร้าว)',
    bankName: 'ไทยพาณิชย์ (SCB)',
    bankAccountNo: '456-7-89012-3',
    bankAccountName: 'บจก. สยาม ที แอนด์ คอฟฟี่'
  },
  {
    id: 'br-03',
    code: 'BKK-KUV',
    name: 'สาขา 3: ม.เกษตรศาสตร์ บาร์ชา',
    address: 'บาร์ชาชงสด ข้างโรงอาหารกลาง 1 ม.เกษตรศาสตร์ (บางเขน), จตุจักร, กรุงเทพฯ 10900',
    phone: '088-765-4321',
    lineId: '@iampos-ku',
    manager: 'คุณต้นกล้า',
    managerPhone: '086-555-6666',
    openingHours: '08:00 - 18:30 น. (จันทร์ - เสาร์)',
    isUnlocked: false, // Requires branch key to unlock
    licenseKeyUsed: null,
    branchKey: 'KUV03-UNIKU-BAR88-46TRW-82VXC',
    dailyTarget: 8000,
    // ช่องทางการรับชำระเงินเฉพาะสาขา 3
    paymentType: 'both',
    promptPayType: 'citizenId',
    promptPayId: '1100400123456',
    promptPayName: 'ร้านชาสยาม Siam Tea (สาขา 3 เกษตร)',
    bankName: 'กรุงไทย (KTB)',
    bankAccountNo: '987-6-54321-0',
    bankAccountName: 'บจก. สยาม ที แอนด์ คอฟฟี่'
  }
];
