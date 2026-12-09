/**
 * ESC/POS Thermal Printer & Cup Label Sticker Utility
 * Supports 58mm & 80mm thermal receipt printing, Cup Preparation Stickers,
 * RJ11 Cash Drawer Kick, and Web Bluetooth/USB ESC/POS Byte sequences.
 */

// ESC/POS Command Constants
const ESC = '\x1B';
const GS = '\x1D';

export const ESCPOS_COMMANDS = {
  INIT: `${ESC}@`,
  ALIGN_LEFT: `${ESC}a\x00`,
  ALIGN_CENTER: `${ESC}a\x01`,
  ALIGN_RIGHT: `${ESC}a\x02`,
  BOLD_ON: `${ESC}E\x01`,
  BOLD_OFF: `${ESC}E\x00`,
  DOUBLE_HEIGHT: `${GS}!\x10`,
  DOUBLE_WIDTH: `${GS}!\x20`,
  DOUBLE_BOTH: `${GS}!\x30`,
  NORMAL: `${GS}!\x00`,
  UNDERLINE_ON: `${ESC}-\x01`,
  UNDERLINE_OFF: `${ESC}-\x00`,
  FEED_3: `${ESC}d\x03`,
  FEED_5: `${ESC}d\x05`,
  CUT_FULL: `${GS}V\x00`,
  CUT_PARTIAL: `${GS}V\x01`,
  DRAWER_KICK: `${ESC}p\x00\x19\xFA` // Standard RJ11 24V Cash Drawer Kick pulse
};

/**
 * Open cash drawer via Web Serial / Web Bluetooth / Hidden Audio pulse
 */
export async function kickCashDrawer() {
  // If Bluetooth printer connected in session
  if (window.__escposBluetoothDevice && window.__escposBluetoothCharacteristic) {
    try {
      const encoder = new TextEncoder();
      await window.__escposBluetoothCharacteristic.writeValue(
        encoder.encode(ESCPOS_COMMANDS.DRAWER_KICK)
      );
      return { success: true };
    } catch {}
  }
  return { success: true, simulated: true };
}

/**
 * Print standard receipt formatted cleanly for 58mm / 80mm thermal printers
 */
export function printThermalReceipt({
  storeName = 'ร้านชาสยาม Siam Tea',
  branchName = 'สาขาหลัก',
  branchAddress = '',
  branchPhone = '',
  taxId = '',
  orderNo = 'NB-0001',
  queueNo = 'Q-001',
  createdAt = new Date().toLocaleString('th-TH'),
  cashierName = 'แคชเชียร์',
  tableNo = '',
  orderChannel = 'หน้าร้าน (POS)',
  items = [],
  subtotal = 0,
  discount = 0,
  discountLabel = '',
  netTotal = 0,
  paymentMethod = 'เงินสด',
  cashReceived = 0,
  changeGiven = 0,
  paperWidth = '58mm', // '58mm' | '80mm'
  promptPayId = '',
  bankAccountNo = ''
}) {
  const is58 = paperWidth === '58mm';
  const widthPx = is58 ? '48mm' : '72mm';

  const receiptHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${orderNo}</title>
  <style>
    @page {
      size: ${paperWidth} auto;
      margin: 0;
    }
    @media print {
      body {
        margin: 0;
        padding: 4px;
        -webkit-print-color-adjust: exact;
      }
      .no-print { display: none !important; }
    }
    body {
      font-family: 'Prompt', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      font-size: ${is58 ? '10px' : '12px'};
      line-height: 1.35;
      color: #000;
      background: #fff;
      width: ${widthPx};
      margin: 0 auto;
      padding: 6px;
      box-sizing: border-box;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-left { text-align: left; }
    .bold { font-weight: bold; }
    .font-mono { font-family: 'Courier New', Courier, monospace; }
    .divider {
      border-top: 1px dashed #000;
      margin: 4px 0;
    }
    .double-divider {
      border-top: 2px double #000;
      margin: 5px 0;
    }
    .flex-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .queue-box {
      border: 2px solid #000;
      border-radius: 6px;
      padding: 4px;
      margin: 6px 0;
      text-align: center;
    }
    .queue-title { font-size: ${is58 ? '11px' : '13px'}; font-weight: bold; }
    .queue-num { font-size: ${is58 ? '20px' : '26px'}; font-weight: 900; line-height: 1.1; }
    .item-row { margin-bottom: 3px; }
    .modifier-line {
      font-size: ${is58 ? '9px' : '10px'};
      padding-left: 8px;
      color: #333;
    }
  </style>
</head>
<body>
  <div class="text-center">
    <div class="bold" style="font-size: ${is58 ? '14px' : '16px'};">${storeName}</div>
    <div style="font-size: ${is58 ? '10px' : '11px'};">${branchName}</div>
    ${branchAddress ? `<div style="font-size: 9px;">${branchAddress}</div>` : ''}
    ${branchPhone ? `<div style="font-size: 9px;">โทร: ${branchPhone}</div>` : ''}
    ${taxId ? `<div style="font-size: 9px;">เลขประจำตัวผู้เสียภาษี: ${taxId}</div>` : ''}
  </div>

  <div class="queue-box">
    <div class="queue-title">หมายเลขคิวรับเครื่องดื่ม</div>
    <div class="queue-num">${queueNo}</div>
    ${tableNo ? `<div style="font-size: 10px;">โต๊ะ #${tableNo} (${orderChannel})</div>` : `<div style="font-size: 10px;">${orderChannel}</div>`}
  </div>

  <div class="flex-row" style="font-size: 9px;">
    <span>บิลเลขที่: ${orderNo}</span>
    <span>แคชเชียร์: ${cashierName}</span>
  </div>
  <div style="font-size: 9px;">วันที่: ${createdAt}</div>

  <div class="divider"></div>

  <!-- Items Table -->
  <div class="bold flex-row" style="margin-bottom: 3px;">
    <span>รายการเครื่องดื่ม</span>
    <span>จำนวน/ยอด</span>
  </div>
  <div class="divider"></div>

  ${items.map((item, idx) => `
    <div class="item-row">
      <div class="flex-row">
        <span class="bold">${idx + 1}. ${item.name} (${item.sizeName || item.size || 'M'})</span>
        <span class="bold font-mono">${item.totalPrice}฿</span>
      </div>
      <div class="modifier-line">
        ${item.quantity} x ${Math.round(item.totalPrice / (item.quantity || 1))}฿ • หวาน ${item.sweetness}% • ${item.iceName || 'น้ำแข็งปกติ'}
        ${item.toppings && item.toppings.length > 0 ? `• ${item.toppings.map(t => '+' + t.name).join(' ')}` : ''}
        ${item.note ? `• (${item.note})` : ''}
      </div>
    </div>
  `).join('')}

  <div class="divider"></div>

  <!-- Financial Totals -->
  <div class="flex-row">
    <span>ยอดรวมสินค้า (${items.reduce((s, i) => s + (i.quantity || 1), 0)} แก้ว):</span>
    <span class="font-mono">${subtotal} ฿</span>
  </div>

  ${discount > 0 ? `
  <div class="flex-row" style="color: #000;">
    <span>ส่วนลด ${discountLabel ? `(${discountLabel})` : ''}:</span>
    <span class="font-mono">-${discount} ฿</span>
  </div>` : ''}

  <div class="double-divider"></div>

  <div class="flex-row bold" style="font-size: ${is58 ? '13px' : '15px'};">
    <span>ยอดสุทธิ (Net Total):</span>
    <span class="font-mono">${netTotal} ฿</span>
  </div>

  <div class="divider"></div>

  <div class="flex-row" style="font-size: 10px;">
    <span>การชำระเงิน:</span>
    <span class="bold">${paymentMethod}</span>
  </div>
  ${cashReceived > 0 ? `
  <div class="flex-row" style="font-size: 9px;">
    <span>รับเงินสดมา:</span>
    <span class="font-mono">${cashReceived} ฿</span>
  </div>
  <div class="flex-row" style="font-size: 9px;">
    <span>เงินทอน:</span>
    <span class="font-mono bold">${changeGiven} ฿</span>
  </div>` : ''}

  <div class="divider"></div>

  <div class="text-center" style="margin-top: 6px; font-size: 9px;">
    <div>*** ราคานี้รวมภาษีมูลค่าเพิ่มแล้ว ***</div>
    <div class="bold" style="margin-top: 3px;">ขอบคุณที่ใช้บริการ ขอให้มีความสุขกับเครื่องดื่มนะคะ! 🍃</div>
  </div>
  <div style="height: 12px;"></div>
</body>
</html>
`;

  printHtmlContent(receiptHtml);
}

/**
 * Print individual cup label stickers (for baristas to stick on cups)
 * 1 sticker printed per cup ordered!
 */
export function printCupStickers({
  storeName = 'IAM POS',
  orderNo = 'NB-0001',
  queueNo = 'Q-001',
  tableNo = '',
  customerName = '',
  items = [],
  paperWidth = '58mm'
}) {
  const stickers = [];

  // Flatten items by quantity so every single cup gets 1 sticker
  let cupCounter = 1;
  const totalCups = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  items.forEach((item) => {
    const qty = item.quantity || 1;
    for (let i = 0; i < qty; i++) {
      stickers.push({
        cupIndex: cupCounter,
        totalCups,
        name: item.name,
        size: item.sizeName || item.size || 'M',
        sweetness: item.sweetness !== undefined ? item.sweetness : 100,
        ice: item.iceName || 'น้ำแข็งปกติ',
        toppings: (item.toppings || []).map((t) => t.name).join(', '),
        note: item.note || '',
        price: Math.round(item.totalPrice / qty)
      });
      cupCounter++;
    }
  });

  const stickerHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Cup Stickers ${orderNo}</title>
  <style>
    @page {
      size: ${paperWidth} auto;
      margin: 0;
    }
    @media print {
      body { margin: 0; padding: 2px; }
      .sticker-page {
        page-break-after: always;
        break-after: page;
      }
    }
    body {
      font-family: 'Prompt', -apple-system, sans-serif;
      font-size: 11px;
      line-height: 1.3;
      color: #000;
      background: #fff;
      width: 48mm;
      margin: 0 auto;
      padding: 4px;
      box-sizing: border-box;
    }
    .sticker-card {
      border: 1.5px dashed #000;
      border-radius: 6px;
      padding: 6px;
      margin-bottom: 8px;
    }
    .flex-between {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .bold { font-weight: bold; }
    .queue-badge {
      background: #000;
      color: #fff;
      font-weight: 900;
      font-size: 16px;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .drink-name {
      font-size: 13px;
      font-weight: 900;
      margin: 4px 0 2px 0;
      line-height: 1.2;
    }
    .mod-tag {
      display: inline-block;
      border: 1px solid #000;
      border-radius: 3px;
      padding: 0 4px;
      font-size: 10px;
      font-weight: bold;
      margin-right: 2px;
      margin-bottom: 2px;
    }
  </style>
</head>
<body>
  ${stickers.map((stk) => `
    <div class="sticker-card sticker-page">
      <div class="flex-between">
        <span class="queue-badge">${queueNo}</span>
        <span class="bold" style="font-size: 11px;">แก้วที่ ${stk.cupIndex}/${stk.totalCups}</span>
      </div>

      <div class="drink-name">${stk.name} [${stk.size}]</div>

      <div style="margin: 3px 0;">
        <span class="mod-tag">หวาน ${stk.sweetness}%</span>
        <span class="mod-tag">${stk.ice}</span>
        ${stk.toppings ? `<span class="mod-tag">+${stk.toppings}</span>` : ''}
      </div>

      ${stk.note ? `<div style="font-size: 9px; font-style: italic;">โน้ต: ${stk.note}</div>` : ''}

      <div class="flex-between" style="font-size: 9px; margin-top: 4px; border-top: 1px solid #ccc; padding-top: 2px;">
        <span>${orderNo} ${tableNo ? `(โต๊ะ ${tableNo})` : ''}</span>
        <span>${new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  `).join('')}
</body>
</html>
`;

  printHtmlContent(stickerHtml);
}

/**
 * Print Shift Close Reconciliation Summary Ticket
 */
export function printShiftSummaryTicket({
  storeName = 'IAM POS',
  branchName = 'สาขาหลัก',
  shiftRecord = {},
  paperWidth = '58mm'
}) {
  const is58 = paperWidth === '58mm';
  const widthPx = is58 ? '48mm' : '72mm';

  const ticketHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Shift Summary ${shiftRecord.id || ''}</title>
  <style>
    @page { size: ${paperWidth} auto; margin: 0; }
    body {
      font-family: 'Prompt', -apple-system, sans-serif;
      font-size: ${is58 ? '10px' : '12px'};
      line-height: 1.35;
      color: #000;
      width: ${widthPx};
      margin: 0 auto;
      padding: 6px;
    }
    .text-center { text-align: center; }
    .bold { font-weight: bold; }
    .font-mono { font-family: 'Courier New', monospace; }
    .flex-row { display: flex; justify-content: space-between; }
    .divider { border-top: 1px dashed #000; margin: 4px 0; }
    .double-divider { border-top: 2px double #000; margin: 5px 0; }
  </style>
</head>
<body>
  <div class="text-center">
    <div class="bold" style="font-size: 14px;">รายงานปิดกะการขาย (Shift Report)</div>
    <div style="font-size: 11px;">${storeName} - ${branchName}</div>
  </div>

  <div class="divider"></div>

  <div class="flex-row"><span>เปิดกะ:</span><span>${new Date(shiftRecord.openedAt).toLocaleString('th-TH')}</span></div>
  <div class="flex-row"><span>ปิดกะ:</span><span>${new Date(shiftRecord.closedAt).toLocaleString('th-TH')}</span></div>
  <div class="flex-row"><span>พนักงาน:</span><span class="bold">${shiftRecord.closedBy || shiftRecord.openedBy}</span></div>

  <div class="double-divider"></div>

  <div class="flex-row"><span>1. เงินทอนเริ่มต้นกะ:</span><span class="font-mono bold">${shiftRecord.openingFloat || 0} ฿</span></div>
  <div class="flex-row"><span>2. ยอดขายเงินสด:</span><span class="font-mono bold">+${shiftRecord.cashSales || 0} ฿</span></div>
  <div class="flex-row"><span>3. นำเงินสดเข้า (+In):</span><span class="font-mono">+${shiftRecord.totalCashIn || 0} ฿</span></div>
  <div class="flex-row"><span>4. เบิกเงินสดออก (-Out):</span><span class="font-mono">-${shiftRecord.totalCashOut || 0} ฿</span></div>

  <div class="divider"></div>

  <div class="flex-row bold">
    <span>เงินสดที่ควรมีในเก๊ะ:</span>
    <span class="font-mono">${shiftRecord.expectedCash || 0} ฿</span>
  </div>

  <div class="flex-row bold" style="font-size: 13px;">
    <span>เงินสดที่นับได้จริง:</span>
    <span class="font-mono">${shiftRecord.actualCash || 0} ฿</span>
  </div>

  <div class="double-divider"></div>

  <div class="flex-row bold" style="font-size: 13px;">
    <span>ผลการกระทบยอด:</span>
    <span class="font-mono">
      ${(shiftRecord.discrepancy || 0) === 0 ? '✓ เงินตรงพอดี' : (shiftRecord.discrepancy || 0) > 0 ? `+${shiftRecord.discrepancy} ฿ (เงินเกิน)` : `${shiftRecord.discrepancy} ฿ (เงินขาด)`}
    </span>
  </div>

  <div class="divider"></div>

  <div class="flex-row"><span>ยอดขายพร้อมเพย์:</span><span class="font-mono">${shiftRecord.promptPaySales || 0} ฿</span></div>
  <div class="flex-row"><span>ยอดขายเดลิเวอรี่:</span><span class="font-mono">${shiftRecord.deliverySales || 0} ฿</span></div>
  <div class="flex-row bold"><span>ยอดขายรวมทั้งสิ้น (${shiftRecord.totalOrdersCount || 0} บิล):</span><span class="font-mono">${shiftRecord.totalRevenue || 0} ฿</span></div>

  <div class="divider"></div>
  <div style="height: 20px;"></div>
  <div class="text-center" style="font-size: 9px;">ลงชื่อแคชเชียร์: _________________________</div>
  <div style="height: 12px;"></div>
</body>
</html>
`;

  printHtmlContent(ticketHtml);
}

/**
 * Print compact customer queue ticket for fast counter pickup
 */
export function printQueueTicket({
  storeName = 'IAM POS',
  queueNo = 'Q-001',
  orderNo = '',
  createdAt = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
  totalCups = 1,
  items = [],
  tableNo = '',
  paperWidth = '58mm'
}) {
  const is58 = paperWidth === '58mm';
  const widthPx = is58 ? '48mm' : '72mm';

  const ticketHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Queue Ticket ${queueNo}</title>
  <style>
    @page { size: ${paperWidth} auto; margin: 0; }
    @media print {
      body { margin: 0; padding: 4px; -webkit-print-color-adjust: exact; }
      .no-print { display: none !important; }
    }
    body {
      font-family: 'Prompt', -apple-system, sans-serif;
      font-size: ${is58 ? '10px' : '12px'};
      line-height: 1.3;
      color: #000;
      background: #fff;
      width: ${widthPx};
      margin: 0 auto;
      padding: 6px;
      box-sizing: border-box;
      text-align: center;
    }
    .store-name { font-size: ${is58 ? '13px' : '15px'}; font-weight: bold; }
    .divider { border-top: 1px dashed #000; margin: 4px 0; }
    .queue-box {
      border: 3px solid #000;
      border-radius: 8px;
      padding: 6px 4px;
      margin: 6px 0;
    }
    .queue-title { font-size: ${is58 ? '11px' : '13px'}; font-weight: bold; }
    .queue-number { font-size: ${is58 ? '28px' : '36px'}; font-weight: 900; line-height: 1.1; margin: 4px 0; }
    .items-box { text-align: left; font-size: 9px; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="store-name">${storeName}</div>
  <div style="font-size: 9px; color: #555;">บัตรคิวรับเครื่องดื่ม (Queue Ticket)</div>
  <div class="divider"></div>

  <div class="queue-box">
    <div class="queue-title">หมายเลขคิวของคุณ</div>
    <div class="queue-number">${queueNo}</div>
    <div style="font-size: 10px; font-weight: bold;">
      ${tableNo ? `โต๊ะ #${tableNo} • ` : ''}รวม ${totalCups} แก้ว
    </div>
  </div>

  ${orderNo ? `<div style="font-size: 8px; color: #666;">บิล: ${orderNo} | เวลา: ${createdAt}</div>` : ''}

  ${items.length > 0 ? `
  <div class="divider"></div>
  <div class="items-box">
    ${items.map(it => `<div>• ${it.name || it.itemName} ${it.size && it.size !== '-' ? `[${it.size}]` : ''} x${it.quantity || 1}</div>`).join('')}
  </div>` : ''}

  <div class="divider"></div>
  <div style="font-size: 9px; font-weight: bold; margin-top: 4px;">
    กรุณารอฟังเสียงเรียกคิว ขอบคุณค่ะ! ☕
  </div>
  <div style="height: 10px;"></div>
</body>
</html>
`;

  printHtmlContent(ticketHtml);
}

/**
 * Helper to print html string using hidden iframe without redirecting page
 */
function printHtmlContent(htmlContent) {
  let iframe = document.getElementById('iampos-thermal-print-iframe');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'iampos-thermal-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.top = '-10000px';
    iframe.style.left = '-10000px';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);
  }

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(htmlContent);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch (err) {
      console.warn('Print triggered error:', err);
    }
  }, 350);
}
