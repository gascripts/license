// Printable QR Standee Generator for Table & Storefront Ordering

/**
 * Creates and prints a single standee sheet (A5/A4 portrait format)
 */
export function printSingleStandee({
  storeName = 'IAM POS CAFE',
  branchName = 'สาขาหลัก',
  tableNo = '01',
  isCounter = false,
  orderUrl = '',
  logoUrl = ''
}) {
  const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(orderUrl)}`;
  const titleText = isCounter ? 'สั่งเครื่องดื่มหน้าร้าน & รับคิว' : `โต๊ะ #${tableNo}`;
  const subtitleText = isCounter ? 'สแกนสั่งด่วน ไม่ต้องรอคิวหน้าร้าน' : 'สแกนสั่งจากโต๊ะ สะดวก รวดเร็ว';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>ป้ายสั่งซื้อ - ${titleText}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;600;800;900&display=swap');
        @page {
          size: A5 portrait;
          margin: 8mm;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: 'Prompt', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #0f172a;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 98vh;
          box-sizing: border-box;
        }
        .card {
          width: 100%;
          max-width: 440px;
          border: 3px solid #1e293b;
          border-radius: 28px;
          padding: 28px 24px;
          text-align: center;
          background: #ffffff;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
          box-sizing: border-box;
        }
        .badge-header {
          display: inline-block;
          background: #f59e0b;
          color: #000000;
          font-weight: 900;
          font-size: 14px;
          letter-spacing: 1px;
          padding: 6px 18px;
          border-radius: 9999px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        .store-title {
          font-size: 26px;
          font-weight: 900;
          color: #0f172a;
          line-height: 1.2;
          margin: 0 0 4px 0;
        }
        .branch-title {
          font-size: 13px;
          color: #64748b;
          margin-bottom: 18px;
        }
        .qr-wrapper {
          background: #f8fafc;
          border: 2px dashed #cbd5e1;
          border-radius: 24px;
          padding: 16px;
          display: inline-block;
          margin: 6px 0 16px 0;
        }
        .qr-img {
          width: 220px;
          height: 220px;
          display: block;
          border-radius: 12px;
        }
        .table-pill {
          background: #0f172a;
          color: #ffffff;
          font-size: 22px;
          font-weight: 900;
          padding: 8px 24px;
          border-radius: 16px;
          display: inline-block;
          margin-bottom: 18px;
          letter-spacing: 0.5px;
        }
        .steps-container {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          background: #f1f5f9;
          border-radius: 16px;
          padding: 12px 8px;
          margin-top: 6px;
        }
        .step-item {
          text-align: center;
        }
        .step-icon {
          font-size: 18px;
          margin-bottom: 2px;
        }
        .step-num {
          font-size: 11px;
          font-weight: 800;
          color: #0f172a;
        }
        .step-desc {
          font-size: 9px;
          color: #64748b;
          line-height: 1.2;
        }
        .footer-note {
          font-size: 10px;
          color: #94a3b8;
          margin-top: 14px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="badge-header">SCAN & ORDER</div>
        <h1 class="store-title">${storeName}</h1>
        <div class="branch-title">${branchName} • สแกนสั่งเครื่องดื่ม & เช็คคิวสด</div>

        <div class="table-pill">${titleText}</div>

        <div class="qr-wrapper">
          <img class="qr-img" src="${qrImageSrc}" alt="QR Order" />
        </div>

        <div class="steps-container">
          <div class="step-item">
            <div class="step-icon">📱</div>
            <div class="step-num">1. สแกน QR</div>
            <div class="step-desc">เปิดด้วยกล้อง/LINE</div>
          </div>
          <div class="step-item">
            <div class="step-icon">🥤</div>
            <div class="step-num">2. เลือกเมนู</div>
            <div class="step-desc">หวาน/น้ำแข็ง/ท็อปปิ้ง</div>
          </div>
          <div class="step-item">
            <div class="step-icon">💳</div>
            <div class="step-num">3. จ่าย&แนบสลิป</div>
            <div class="step-desc">สแกนจ่ายเงินสะดวก</div>
          </div>
          <div class="step-item">
            <div class="step-icon">🔔</div>
            <div class="step-num">4. รอเรียกคิว</div>
            <div class="step-desc">แจ้งเตือนสั่นถึงมือถือ</div>
          </div>
        </div>

        <div class="footer-note">
          ระบบจะแจ้งเตือนพร้อมสั่นและเสียงพูดเมื่อเครื่องดื่มของคุณพร้อมเสิร์ฟ ขอบคุณที่ใช้บริการค่ะ
        </div>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 350);
        };
      </script>
    </body>
    </html>
  `;

  openPrintIframe(html);
}

/**
 * Creates and prints multiple table standee sheets in one batch (e.g. Tables 1 through N)
 */
export function printBatchStandees({
  storeName = 'IAM POS CAFE',
  branchName = 'สาขาหลัก',
  startTable = 1,
  endTable = 10,
  baseUrl = ''
}) {
  const cardsHtml = [];
  for (let t = startTable; t <= endTable; t++) {
    const tableNo = String(t).padStart(2, '0');
    const orderUrl = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}portal=customer&table=${tableNo}`;
    const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(orderUrl)}`;

    cardsHtml.push(`
      <div class="page-break">
        <div class="card">
          <div class="badge-header">SCAN & ORDER</div>
          <h1 class="store-title">${storeName}</h1>
          <div class="branch-title">${branchName} • สแกนสั่งเครื่องดื่ม & เช็คคิวสด</div>

          <div class="table-pill">โต๊ะ #${tableNo}</div>

          <div class="qr-wrapper">
            <img class="qr-img" src="${qrImageSrc}" alt="QR Order" />
          </div>

          <div class="steps-container">
            <div class="step-item">
              <div class="step-icon">📱</div>
              <div class="step-num">1. สแกน QR</div>
              <div class="step-desc">เปิดด้วยกล้อง/LINE</div>
            </div>
            <div class="step-item">
              <div class="step-icon">🥤</div>
              <div class="step-num">2. เลือกเมนู</div>
              <div class="step-desc">หวาน/น้ำแข็ง/ท็อปปิ้ง</div>
            </div>
            <div class="step-item">
              <div class="step-icon">💳</div>
              <div class="step-num">3. จ่าย&แนบสลิป</div>
              <div class="step-desc">สแกนจ่ายเงินสะดวก</div>
            </div>
            <div class="step-item">
              <div class="step-icon">🔔</div>
              <div class="step-num">4. รอเรียกคิว</div>
              <div class="step-desc">แจ้งเตือนสั่นถึงมือถือ</div>
            </div>
          </div>

          <div class="footer-note">
            ระบบจะแจ้งเตือนพร้อมสั่นและเสียงพูดเมื่อเครื่องดื่มของคุณพร้อมเสิร์ฟ ขอบคุณที่ใช้บริการค่ะ
          </div>
        </div>
      </div>
    `);
  }

  const fullHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>ป้ายสั่งซื้อโต๊ะ ${startTable} - ${endTable}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;600;800;900&display=swap');
        @page {
          size: A5 portrait;
          margin: 8mm;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: 'Prompt', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #0f172a;
          background: #ffffff;
        }
        .page-break {
          page-break-after: always;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 98vh;
          box-sizing: border-box;
        }
        .page-break:last-child {
          page-break-after: auto;
        }
        .card {
          width: 100%;
          max-width: 440px;
          border: 3px solid #1e293b;
          border-radius: 28px;
          padding: 28px 24px;
          text-align: center;
          background: #ffffff;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
          box-sizing: border-box;
        }
        .badge-header {
          display: inline-block;
          background: #f59e0b;
          color: #000000;
          font-weight: 900;
          font-size: 14px;
          letter-spacing: 1px;
          padding: 6px 18px;
          border-radius: 9999px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        .store-title {
          font-size: 26px;
          font-weight: 900;
          color: #0f172a;
          line-height: 1.2;
          margin: 0 0 4px 0;
        }
        .branch-title {
          font-size: 13px;
          color: #64748b;
          margin-bottom: 18px;
        }
        .qr-wrapper {
          background: #f8fafc;
          border: 2px dashed #cbd5e1;
          border-radius: 24px;
          padding: 16px;
          display: inline-block;
          margin: 6px 0 16px 0;
        }
        .qr-img {
          width: 220px;
          height: 220px;
          display: block;
          border-radius: 12px;
        }
        .table-pill {
          background: #0f172a;
          color: #ffffff;
          font-size: 22px;
          font-weight: 900;
          padding: 8px 24px;
          border-radius: 16px;
          display: inline-block;
          margin-bottom: 18px;
          letter-spacing: 0.5px;
        }
        .steps-container {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          background: #f1f5f9;
          border-radius: 16px;
          padding: 12px 8px;
          margin-top: 6px;
        }
        .step-item {
          text-align: center;
        }
        .step-icon {
          font-size: 18px;
          margin-bottom: 2px;
        }
        .step-num {
          font-size: 11px;
          font-weight: 800;
          color: #0f172a;
        }
        .step-desc {
          font-size: 9px;
          color: #64748b;
          line-height: 1.2;
        }
        .footer-note {
          font-size: 10px;
          color: #94a3b8;
          margin-top: 14px;
        }
      </style>
    </head>
    <body>
      ${cardsHtml.join('')}

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 450);
        };
      </script>
    </body>
    </html>
  `;

  openPrintIframe(fullHtml);
}

function openPrintIframe(htmlContent) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';

  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(htmlContent);
  doc.close();

  setTimeout(() => {
    try {
      document.body.removeChild(iframe);
    } catch (e) {}
  }, 60000);
}
