import { createClient } from '@supabase/supabase-js';

// ค่า Environment Variables สำหรับ Store Database (Supabase Project: iampos)
const STORE_URL = import.meta.env.VITE_SUPABASE_STORE_URL || 'https://gdzzfjxenldmzjmwmwci.supabase.co';
const STORE_KEY = import.meta.env.VITE_SUPABASE_STORE_ANON_KEY || 'sb_publishable_rLZWG_aV4j3pkxfiuXqvmA_G1md9qmR';

// สร้าง Supabase Client สำหรับฐานข้อมูลร้านค้า (Store DB)
export const supabaseStore = STORE_URL && STORE_KEY
  ? createClient(STORE_URL, STORE_KEY, {
      auth: { persistSession: false },
      realtime: { params: { eventsPerSecond: 10 } }
    })
  : null;

/**
 * ----------------------------------------------------
 * ร้านค้าส่วนกลาง (Stores Master in iampos)
 * ----------------------------------------------------
 */
export async function syncStoreTenantToIampos(store) {
  if (!supabaseStore || !store?.storeId) return;
  try {
    await supabaseStore.from('stores').upsert([
      {
        store_id: store.storeId,
        store_slug: store.storeSlug || store.storeId.toLowerCase().replace(/[^a-z0-9]/g, ''),
        store_name: store.storeName,
        status: store.status || 'active',
        owner_key: store.ownerKey
      }
    ]);
  } catch (err) {
    console.warn('[Store DB] ซิงค์ร้านค้าลง stores table ไม่สำเร็จ:', err.message);
  }
}

/**
 * ลบร้านค้าออกจากระบบแบบ CASCADE (กวาดล้างข้อมูลลูกทุกตารางของร้านนี้แบบหมดจด)
 * @param {string} storeId - รหัสร้านค้า เช่น 'STORE-8891'
 */
export async function deleteStoreCascading(storeId) {
  if (!supabaseStore || !storeId) return { success: false, error: 'No client or storeId' };
  try {
    const { error } = await supabaseStore.from('stores').delete().eq('store_id', storeId);
    if (error) throw error;
    console.log('[Store DB] ลบร้านค้าและข้อมูลลูกทั้งหมดแบบ CASCADE สำเร็จ:', storeId);
    return { success: true };
  } catch (err) {
    console.warn('[Store DB] ลบร้านแบบ CASCADE ไม่สำเร็จ:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * ----------------------------------------------------
 * ตัวช่วยแกะ Metadata ของออเดอร์ (รูปสลิป, โต๊ะ, คิว, รายการสินค้า)
 * ที่เข้ารหัส JSON เก็บไว้ในคอลัมน์ cancel_reason
 * ----------------------------------------------------
 */
export function parseOrderMetadata(record) {
  if (!record) return {};
  if (record.cancel_reason && typeof record.cancel_reason === 'string' && record.cancel_reason.startsWith('{')) {
    try {
      return JSON.parse(record.cancel_reason);
    } catch (e) {}
  }
  return {};
}

/**
 * ซิงค์ออเดอร์ใหม่ขึ้น Supabase Store DB (พร้อม fallback เก็บในเครื่องถ้าออฟไลน์หรือไม่มี Supabase)
 * @param {object} orderData - ข้อมูลคำสั่งซื้อ
 * @param {string} storeId - รหัสร้านค้า
 */
export async function syncOrderToSupabase(orderData, storeId = 'STORE-8891') {
  if (!supabaseStore) {
    console.info('[Store DB] ใช้งาน Local Storage Mode (ไม่ได้ระบุ Supabase Store Credentials)');
    return { success: true, mode: 'local' };
  }

  const effectiveStoreId = storeId || orderData.storeId || 'STORE-8891';

  try {
    // แพ็กลักษณะพิเศษและข้อมูลสำคัญ (สลิป, โต๊ะ, คิว, รายการเครื่องดื่ม) ลง cancel_reason (PostgreSQL TEXT รองรับได้ไม่จำกัด)
    const metaPayload = {
      tableNo: orderData.tableNo || null,
      queueNo: orderData.queueNo || null,
      slipImage: orderData.slipImage || null,
      slipVerified: Boolean(orderData.slipVerified),
      paymentMethod: orderData.paymentMethod || 'promptpay',
      pickupTimeDisplay: orderData.pickupTimeDisplay || (orderData.pickupType === 'dine_in' ? 'ทานที่ร้าน' : 'รับทันที'),
      items: Array.isArray(orderData.items) ? orderData.items : [],
      realCancelReason: orderData.cancelReason || null
    };

    // 1. Upsert Master Order
    const { error: orderError } = await supabaseStore.from('orders').upsert([
      {
        order_no: orderData.orderNo,
        store_id: effectiveStoreId,
        branch_id: orderData.branchId || 'br-01',
        customer_name: orderData.customerName || 'ลูกค้าหน้าร้าน',
        customer_phone: orderData.customerPhone || null,
        order_type: orderData.orderType || 'pos',
        pickup_type: orderData.pickupType || 'now',
        scheduled_time: orderData.scheduledTime || null,
        status: orderData.status || 'received',
        payment_option: orderData.paymentOption || 'full',
        total_amount: orderData.totalAmount || 0,
        paid_amount: orderData.paidAmount || orderData.totalAmount || 0,
        deposit_balance: orderData.depositBalance || 0,
        cancel_reason: JSON.stringify(metaPayload)
      }
    ]);

    if (orderError) throw orderError;

    // 2. Insert Order Items into relational table
    if (orderData.items && orderData.items.length > 0) {
      const itemsPayload = orderData.items.map((item) => ({
        order_no: orderData.orderNo,
        drink_id: item.drinkId || item.id || 'drink-unknown',
        drink_name: item.name || item.drinkName || 'เครื่องดื่ม',
        size: item.size || 'M',
        sweetness: item.sweetness ?? 100,
        ice: item.ice || 'normal',
        toppings: item.toppings || [],
        quantity: item.quantity || 1,
        unit_price: item.unitPrice || item.price || 0,
        total_price: item.totalPrice || ((item.unitPrice || item.price || 0) * (item.quantity || 1)),
        note: item.note || ''
      }));

      const { error: itemsError } = await supabaseStore.from('order_items').insert(itemsPayload);
      if (itemsError) console.warn('[Store DB] order_items insert warning:', itemsError.message);
    }

    return { success: true, mode: 'supabase' };
  } catch (error) {
    console.warn('[Store DB] ซิงค์ขึ้น Supabase ไม่สำเร็จ บันทึกใน Local Cache แทน:', error.message);
    return { success: false, error: error.message, mode: 'fallback_local' };
  }
}

/**
 * อัปเดตสถานะออเดอร์ใน Supabase
 * @param {string} orderNo - รหัสออเดอร์
 * @param {string} status - สถานะใหม่
 * @param {object} [extraMeta] - ข้อมูลเพิ่มเติม เช่น queueNo, slipVerified, tableNo
 */
export async function updateOrderStatusInSupabase(orderNo, status, extraMeta = null) {
  if (!supabaseStore || !orderNo) return;
  try {
    const updatePayload = { status };
    if (extraMeta) {
      updatePayload.cancel_reason = JSON.stringify(extraMeta);
    }
    await supabaseStore
      .from('orders')
      .update(updatePayload)
      .eq('order_no', orderNo);
  } catch (err) {
    console.warn('[Store DB] อัปเดตสถานะใน Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ดึงรายการคำสั่งซื้อล่าสุดจาก Supabase
 * @param {string} storeId - รหัสร้านค้า
 */
export async function fetchOrdersFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('orders')
      .select('*, order_items(*)')
      .eq('store_id', storeId)
      .order('created_at', { ascending: false })
      .limit(60);

    if (error) throw error;
    if (!data) return [];

    return data.map((o) => {
      const meta = parseOrderMetadata(o);
      const itemsFromRel = (o.order_items || []).map((i) => ({
        id: i.drink_id,
        drinkId: i.drink_id,
        name: i.drink_name,
        size: i.size,
        sweetness: i.sweetness,
        ice: i.ice,
        toppings: i.toppings || [],
        quantity: i.quantity,
        unitPrice: i.unit_price,
        totalPrice: i.total_price,
        note: i.note || ''
      }));

      // ถ้า order_items ว่าง ให้ fallback ใช้ items จาก meta payload
      const finalItems = itemsFromRel.length > 0 ? itemsFromRel : (meta.items || []);

      return {
        orderNo: o.order_no,
        queueNo: meta.queueNo || o.queue_no || (o.status === 'pending_payment' ? null : o.order_no),
        tableNo: meta.tableNo || o.table_no || null,
        customerName: o.customer_name || 'ลูกค้า',
        customerPhone: o.customer_phone || '',
        orderType: o.order_type || 'pos',
        pickupType: o.pickup_type || 'now',
        pickupTimeDisplay: meta.pickupTimeDisplay || o.pickup_time_display || (o.pickup_type === 'dine_in' ? 'ทานที่ร้าน' : 'รับทันที'),
        scheduledTime: o.scheduled_time || null,
        status: o.status || 'received',
        paymentOption: o.payment_option || 'full',
        paymentMethod: meta.paymentMethod || o.payment_method || 'promptpay',
        totalAmount: o.total_amount || 0,
        paidAmount: o.paid_amount || o.total_amount || 0,
        depositBalance: o.deposit_balance || 0,
        remainingAmount: o.deposit_balance || 0,
        slipImage: meta.slipImage || o.slip_url || null,
        slipVerified: meta.slipVerified !== undefined ? meta.slipVerified : Boolean(o.slip_verified),
        branchId: o.branch_id || 'br-01',
        branchName: o.branch_name || 'สาขาหลัก',
        createdAt: o.created_at,
        displayDate: new Date(o.created_at).toLocaleString('th-TH'),
        cancelReason: meta.realCancelReason || (o.status === 'cancelled' && !o.cancel_reason?.startsWith('{') ? o.cancel_reason : null),
        items: finalItems
      };
    });
  } catch (err) {
    console.warn('[Store DB] fetchOrdersFromSupabase warning:', err.message);
    return null;
  }
}

/**
 * ซิงค์สมาชิกขึ้น Supabase (แยกร้านค้าด้วย store_id)
 * @param {object} member - ข้อมูลสมาชิก
 * @param {string} storeId - รหัสร้านค้า
 */
export async function syncMemberToSupabase(member, storeId = 'STORE-8891') {
  if (!supabaseStore || !member?.phone) return { success: false, error: 'No client or phone' };
  const effectiveStoreId = storeId || member.storeId || 'STORE-8891';
  try {
    const { data, error } = await supabaseStore.from('members').upsert(
      [
        {
          store_id: effectiveStoreId,
          phone: member.phone,
          name: member.name,
          pin: member.pin || '1234',
          email: member.email || '',
          stamps: member.stamps || 0,
          free_cups_available: member.freeCupVouchers || member.free_cups_available || 0,
          total_spent: member.totalSpent || member.total_spent || 0,
          total_cups: member.totalCups || member.total_cups || 0,
          tier: member.tier || 'Silver'
        }
      ],
      { onConflict: 'store_id,phone' }
    ).select();

    if (error) {
      console.warn('[Store DB] ซิงค์สมาชิกขึ้น Supabase มีข้อผิดพลาด:', error.message);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    console.warn('[Store DB] ซิงค์สมาชิกไม่สำเร็จ:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * ดึงรายการสมาชิกทั้งหมดของร้านค้าจาก Supabase
 * @param {string} storeId - รหัสร้านค้า
 */
export async function fetchMembersFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return [];
  try {
    const { data, error } = await supabaseStore
      .from('members')
      .select('*')
      .eq('store_id', storeId);
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('[Store DB] ดึงข้อมูลสมาชิกจาก Supabase ไม่สำเร็จ:', err.message);
    return [];
  }
}

/**
 * ซิงค์การตัดสต็อกวัตถุดิบ (Recipe Deduction)
 * @param {Array} ingredients - รายการวัตถุดิบที่ต้องตัด
 * @param {string} storeId - รหัสร้านค้า
 */
export async function deductInventoryInSupabase(ingredients, storeId = 'STORE-8891') {
  if (!supabaseStore || !ingredients || ingredients.length === 0) return;

  try {
    for (const ing of ingredients) {
      const { data, error } = await supabaseStore
        .from('inventory_items')
        .select('quantity')
        .eq('store_id', storeId)
        .eq('id', ing.id)
        .single();

      if (!error && data) {
        const newQty = Math.max(0, Number(data.quantity) - Number(ing.amount));
        await supabaseStore
          .from('inventory_items')
          .update({ quantity: newQty, updated_at: new Date().toISOString() })
          .eq('store_id', storeId)
          .eq('id', ing.id);
      }
    }
  } catch (err) {
    console.warn('[Store DB] ตัดสต็อกใน Supabase ขัดข้อง:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * หมวดหมู่สินค้า (Categories)
 * ----------------------------------------------------
 */
export async function fetchCategoriesFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('categories')
      .select('*')
      .eq('store_id', storeId)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map((c) => ({
      id: c.id,
      name: c.name,
      nameEn: c.name_en || '',
      icon: c.icon || 'Sparkles',
      color: c.color || '#F59E0B',
      image: c.image || null
    }));
  } catch (err) {
    console.warn('[Store DB] ดึง categories จาก Supabase ไม่สำเร็จ:', err.message);
    return null;
  }
}

export async function syncCategoryToSupabase(cat, sortOrder = 0, storeId = 'STORE-8891') {
  if (!supabaseStore || !cat?.id) return;
  try {
    await supabaseStore.from('categories').upsert([
      {
        id: cat.id,
        store_id: storeId,
        name: cat.name,
        name_en: cat.nameEn || '',
        icon: cat.icon || 'Sparkles',
        color: cat.color || '#F59E0B',
        image: cat.image || null,
        sort_order: sortOrder
      }
    ], { onConflict: 'store_id,id' });
  } catch (err) {
    console.warn('[Store DB] ซิงค์ category ขึ้น Supabase ไม่สำเร็จ:', err.message);
  }
}

export async function deleteCategoryFromSupabase(catId, storeId = 'STORE-8891') {
  if (!supabaseStore || !catId) return;
  try {
    await supabaseStore.from('categories').delete().eq('store_id', storeId).eq('id', catId);
  } catch (err) {
    console.warn('[Store DB] ลบ category จาก Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * รายการเมนูเครื่องดื่ม (Menu Items)
 * ----------------------------------------------------
 */
export async function fetchMenuItemsFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('menu_items')
      .select('*')
      .eq('store_id', storeId);
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map((item) => ({
      id: item.id,
      category: item.category,
      name: item.name,
      nameEn: item.name_en || '',
      price: Number(item.price) || 0,
      badge: item.badge || null,
      color: item.color || '#F59E0B',
      defaultSize: item.default_size || 'M',
      defaultSweetness: item.default_sweetness ?? 100,
      defaultIce: item.default_ice || 'normal',
      points: Number(item.points) || 5,
      imageCode: item.image_code || null,
      image: item.image || null,
      isActive: item.is_active !== false
    }));
  } catch (err) {
    console.warn('[Store DB] ดึง menu_items จาก Supabase ไม่สำเร็จ:', err.message);
    return null;
  }
}

export async function syncMenuItemToSupabase(item, storeId = 'STORE-8891') {
  if (!supabaseStore || !item?.id) return;
  try {
    await supabaseStore.from('menu_items').upsert([
      {
        id: item.id,
        store_id: storeId,
        category: item.category || 'milktea',
        name: item.name,
        name_en: item.nameEn || '',
        price: Number(item.price) || 0,
        badge: item.badge || null,
        color: item.color || '#F59E0B',
        default_size: item.defaultSize || 'M',
        default_sweetness: item.defaultSweetness ?? 100,
        default_ice: item.defaultIce || 'normal',
        points: Number(item.points) || 5,
        image_code: item.imageCode || null,
        image: item.image || null,
        is_active: item.isActive !== false
      }
    ], { onConflict: 'store_id,id' });
  } catch (err) {
    console.warn('[Store DB] ซิงค์ menu_item ขึ้น Supabase ไม่สำเร็จ:', err.message);
  }
}

export async function deleteMenuItemFromSupabase(itemId, storeId = 'STORE-8891') {
  if (!supabaseStore || !itemId) return;
  try {
    await supabaseStore.from('menu_items').delete().eq('store_id', storeId).eq('id', itemId);
  } catch (err) {
    console.warn('[Store DB] ลบ menu_item จาก Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * วัตถุดิบและสต็อกสินค้า (Inventory Items)
 * ----------------------------------------------------
 */
export async function fetchInventoryFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('inventory_items')
      .select('*')
      .eq('store_id', storeId);
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map((inv) => ({
      id: inv.id,
      name: inv.name,
      category: inv.category || 'other',
      metricType: inv.metric_type || 'weight',
      baseMetricUnit: inv.base_metric_unit || 'g',
      primaryUnit: inv.primary_unit || 'ถุง (1 กก.)',
      basePerPrimary: Number(inv.base_per_primary) || 1000,
      subUnit: inv.default_sub_unit || inv.unit || 'ช้อน',
      defaultSubUnit: inv.default_sub_unit || 'tsp',
      conversionRatio: Number(inv.base_per_primary) || 1000,
      quantity: Number(inv.quantity) || 0,
      unit: inv.unit || 'กรัม',
      minAlert: Number(inv.min_alert) || 20,
      costPerUnit: Number(inv.cost_per_unit) || 0,
      costPerBase: Number(inv.cost_per_base) || 0,
      costPerPrimary: Number(inv.cost_per_primary) || 0
    }));
  } catch (err) {
    console.warn('[Store DB] ดึง inventory จาก Supabase ไม่สำเร็จ:', err.message);
    return null;
  }
}

export async function syncInventoryItemToSupabase(inv, storeId = 'STORE-8891') {
  if (!supabaseStore || !inv?.id) return;
  try {
    await supabaseStore.from('inventory_items').upsert([
      {
        id: inv.id,
        store_id: storeId,
        name: inv.name,
        category: inv.category || 'other',
        metric_type: inv.metricType || 'weight',
        base_metric_unit: inv.baseMetricUnit || 'g',
        primary_unit: inv.primaryUnit || 'ถุง (1 กก.)',
        base_per_primary: Number(inv.basePerPrimary || inv.conversionRatio) || 1000,
        default_sub_unit: inv.defaultSubUnit || inv.subUnit || 'tsp',
        quantity: Number(inv.quantity) || 0,
        unit: inv.unit || inv.subUnit || 'กรัม',
        min_alert: Number(inv.minAlert) || 20,
        cost_per_unit: Number(inv.costPerUnit) || 0,
        cost_per_base: Number(inv.costPerBase) || 0,
        cost_per_primary: Number(inv.costPerPrimary) || 0,
        updated_at: new Date().toISOString()
      }
    ], { onConflict: 'store_id,id' });
  } catch (err) {
    console.warn('[Store DB] ซิงค์ inventory ขึ้น Supabase ไม่สำเร็จ:', err.message);
  }
}

export async function deleteInventoryItemFromSupabase(itemId, storeId = 'STORE-8891') {
  if (!supabaseStore || !itemId) return;
  try {
    await supabaseStore.from('inventory_items').delete().eq('store_id', storeId).eq('id', itemId);
  } catch (err) {
    console.warn('[Store DB] ลบ inventory จาก Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * สาขาของร้าน (Branches)
 * ----------------------------------------------------
 */
export async function fetchBranchesFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('branches')
      .select('*')
      .eq('store_id', storeId);
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map((b) => ({
      id: b.id,
      code: b.code || '',
      name: b.name,
      address: b.address || '',
      phone: b.phone || '',
      lineId: b.line_id || '',
      manager: b.manager || '',
      managerPhone: b.manager_phone || '',
      openingHours: b.opening_hours || '09:00 - 20:00 น.',
      isUnlocked: b.is_unlocked !== false,
      licenseKeyUsed: b.license_key_used || null,
      branchKey: b.branch_key || null,
      dailyTarget: Number(b.daily_target) || 10000
    }));
  } catch (err) {
    console.warn('[Store DB] ดึง branches จาก Supabase ไม่สำเร็จ:', err.message);
    return null;
  }
}

export async function syncBranchToSupabase(branch, storeId = 'STORE-8891') {
  if (!supabaseStore || !branch?.id) return;
  try {
    await supabaseStore.from('branches').upsert([
      {
        id: branch.id,
        store_id: storeId,
        code: branch.code || '',
        name: branch.name,
        address: branch.address || '',
        phone: branch.phone || '',
        line_id: branch.lineId || '',
        manager: branch.manager || '',
        manager_phone: branch.managerPhone || '',
        opening_hours: branch.openingHours || '09:00 - 20:00 น.',
        is_unlocked: branch.isUnlocked !== false,
        license_key_used: branch.licenseKeyUsed || null,
        branch_key: branch.branchKey || null,
        daily_target: Number(branch.dailyTarget) || 10000
      }
    ], { onConflict: 'store_id,id' });
  } catch (err) {
    console.warn('[Store DB] ซิงค์ branch ขึ้น Supabase ไม่สำเร็จ:', err.message);
  }
}

export async function deleteBranchFromSupabase(branchId, storeId = 'STORE-8891') {
  if (!supabaseStore || !branchId) return;
  try {
    await supabaseStore.from('branches').delete().eq('store_id', storeId).eq('id', branchId);
  } catch (err) {
    console.warn('[Store DB] ลบ branch จาก Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * พนักงานประจำร้าน (Store Staff)
 * ----------------------------------------------------
 */
export async function fetchStoreStaffFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('store_staff')
      .select('*')
      .eq('store_id', storeId);
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map((s) => ({
      id: s.id,
      name: s.name,
      username: s.username,
      password: s.password,
      role: s.role || 'cashier',
      branchId: s.branch_id || 'br-01'
    }));
  } catch (err) {
    console.warn('[Store DB] ดึง store_staff จาก Supabase ไม่สำเร็จ:', err.message);
    return null;
  }
}

export async function syncStoreStaffToSupabase(staff, storeId = 'STORE-8891') {
  if (!supabaseStore || !staff?.username) return;
  try {
    await supabaseStore.from('store_staff').upsert([
      {
        id: staff.id || `st-${Date.now()}`,
        store_id: storeId,
        name: staff.name,
        username: staff.username,
        password: staff.password,
        role: staff.role || 'cashier',
        branch_id: staff.branchId || 'br-01'
      }
    ], { onConflict: 'store_id,username' });
  } catch (err) {
    console.warn('[Store DB] ซิงค์ store_staff ขึ้น Supabase ไม่สำเร็จ:', err.message);
  }
}

export async function deleteStoreStaffFromSupabase(username, storeId = 'STORE-8891') {
  if (!supabaseStore || !username) return;
  try {
    await supabaseStore.from('store_staff').delete().eq('store_id', storeId).eq('username', username);
  } catch (err) {
    console.warn('[Store DB] ลบ store_staff จาก Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * คำขอรีเซ็ตรหัสผ่าน (Reset Requests)
 * ----------------------------------------------------
 */
export async function fetchResetRequestsFromSupabase(storeId = 'STORE-8891') {
  if (!supabaseStore) return null;
  try {
    const { data, error } = await supabaseStore
      .from('reset_requests')
      .select('*')
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('[Store DB] ดึง reset_requests จาก Supabase ไม่สำเร็จ:', err.message);
    return null;
  }
}

export async function syncResetRequestToSupabase(req, storeId = 'STORE-8891') {
  if (!supabaseStore || !req?.id) return;
  try {
    await supabaseStore.from('reset_requests').upsert([
      {
        id: req.id,
        store_id: storeId,
        name: req.name,
        phone: req.phone,
        email: req.email || null,
        type: req.type || 'customer',
        reason: req.reason || '',
        status: req.status || 'pending'
      }
    ]);
  } catch (err) {
    console.warn('[Store DB] ซิงค์ reset_request ขึ้น Supabase ไม่สำเร็จ:', err.message);
  }
}

/**
 * ----------------------------------------------------
 * Real-time Broadcast ข้ามอุปกรณ์ (Cross-device Queue Calling)
 * ส่งสัญญาณเรียกคิวไปยังมือถือของลูกค้าทุกเครื่องแบบทันที
 * ----------------------------------------------------
 */
let globalSupabaseChannel = null;

export function getGlobalSupabaseChannel() {
  if (!supabaseStore) return null;
  if (!globalSupabaseChannel) {
    globalSupabaseChannel = supabaseStore.channel('iampos_global_sync');
    globalSupabaseChannel.subscribe();
  }
  return globalSupabaseChannel;
}

export function broadcastQueueCallToSupabase(callPayload) {
  if (!supabaseStore || !callPayload) return;
  try {
    const channel = getGlobalSupabaseChannel();
    if (channel) {
      channel.send({
        type: 'broadcast',
        event: 'CALL_QUEUE',
        payload: callPayload
      });
    }
  } catch (err) {
    console.warn('[Store DB] broadcastQueueCallToSupabase error:', err);
  }
}

/**
 * ฟังการเปลี่ยนแปลงออเดอร์แบบ Real-time (สำหรับหน้าจอ KDS และสถานะจอลูกค้า)
 * @param {function} onOrderChange - callback เมื่อมีออเดอร์ใหม่หรือสถานะเปลี่ยน
 * @param {function} [onQueueCall] - callback เมื่อมีการกดเรียกคิวข้ามอุปกรณ์
 */
export function subscribeToOrdersRealtime(onOrderChange, onQueueCall = null) {
  if (!supabaseStore) return () => {};

  const ordersChannel = supabaseStore
    .channel('public:orders')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
      onOrderChange(payload);
    })
    .subscribe();

  const syncChannel = getGlobalSupabaseChannel();
  if (syncChannel && typeof onQueueCall === 'function') {
    syncChannel.on('broadcast', { event: 'CALL_QUEUE' }, ({ payload }) => {
      if (payload) {
        onQueueCall(payload);
      }
    });
  }

  return () => {
    supabaseStore.removeChannel(ordersChannel);
  };
}
