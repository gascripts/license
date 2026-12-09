import React, { useState } from 'react';
import { X, QrCode, Copy, Check, ExternalLink, Printer, Download, Smartphone, Share2, CreditCard } from 'lucide-react';
import { sound } from '../utils/audio';

export default function QrShareModal({
  isOpen,
  onClose,
  store,
  customerUrl,
  branch
}) {
  const [activeType, setActiveType] = useState('order'); // 'order' | 'payment'
  const [copied, setCopied] = useState(false);
  const [promptPayPhone, setPromptPayPhone] = useState(store?.phone || '0812345678');
  const [customAmount, setCustomAmount] = useState('');

  const [tableNumber, setTableNumber] = useState('01');

  if (!isOpen) return null;

  const baseUrl = customerUrl || `https://iampos.web.app/?store=${store?.storeSlug || store?.storeId || 'neonboba'}`;
  const currentStoreUrl = tableNumber ? `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}table=${encodeURIComponent(tableNumber)}` : baseUrl;

  // Generate QR Code URL via reliable public QR API
  const orderQrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(currentStoreUrl)}`;
  const paymentQrImageUrl = `https://promptpay.io/${promptPayPhone.replace(/[^0-9]/g, '')}.png`;

  const handleCopy = (text) => {
    sound.tap();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    sound.tap();
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150 overflow-y-auto">
      <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-sm sm:max-w-md p-4 sm:p-5 space-y-3.5 shadow-2xl text-white max-h-[88vh] overflow-y-auto no-scrollbar my-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#242C3E] pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">QR Code & ลิงก์ร้านค้า</h3>
              <p className="text-[10px] sm:text-[11px] text-slate-400">สำหรับตั้งโต๊ะ ให้ลูกค้าสแกนสั่งซื้อหรือจ่ายเงิน</p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher: QR สั่งซื้อ vs QR รับเงิน */}
        <div className="bg-[#181D2C] p-1 rounded-xl border border-[#252E42] flex text-xs">
          <button
            type="button"
            onClick={() => {
              sound.tap();
              setActiveType('order');
            }}
            className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all text-xs ${
              activeType === 'order'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>QR สั่งซื้อโต๊ะ</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.tap();
              setActiveType('payment');
            }}
            className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all text-xs ${
              activeType === 'payment'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>QR พร้อมเพย์</span>
          </button>
        </div>

        {/* Optional Table Number Input for Table Tent QR */}
        {activeType === 'order' && (
          <div className="flex items-center gap-2 bg-[#181D2C] px-3 py-1.5 rounded-xl border border-[#252E42] text-xs">
            <span className="text-slate-400 shrink-0">เลขโต๊ะ:</span>
            <input
              type="text"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="เช่น 01, A1"
              className="bg-transparent border-none text-purple-400 font-bold focus:outline-none w-20 text-xs"
            />
            <span className="text-[10px] text-slate-500 ml-auto">(ระบบจะจำเลขโต๊ะให้อัตโนมัติ)</span>
          </div>
        )}

        {/* QR Display Card (Compact & Responsive) */}
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 text-center space-y-2 text-slate-900 shadow-inner flex flex-col items-center">
          <div className="text-xs font-bold text-slate-800 tracking-wide uppercase">
            {store?.storeName || 'IAM POS CAFE'}
          </div>
          {activeType === 'order' && tableNumber && (
            <div className="text-[11px] font-black text-purple-700 -mt-1">
              โต๊ะ #{tableNumber}
            </div>
          )}

          {/* QR Image */}
          <div className="w-36 h-36 sm:w-44 sm:h-44 bg-white p-1.5 rounded-xl border border-slate-200 flex items-center justify-center shadow-xs">
            <img
              src={activeType === 'order' ? orderQrImageUrl : paymentQrImageUrl}
              alt="QR Code"
              className="w-full h-full object-contain"
              onError={(e) => {
                if (activeType === 'payment') {
                  e.target.src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(promptPayPhone)}`;
                }
              }}
            />
          </div>

          <div className="text-[11px] font-bold text-purple-700">
            {activeType === 'order' ? '📱 สแกนสั่งจากโต๊ะ เปิดเมนูทันที' : `💳 สแกนจ่ายพร้อมเพย์ (${promptPayPhone})`}
          </div>
        </div>

        {/* Link & URL Bar */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <div className="bg-[#181D2C] border border-[#252E42] px-2.5 py-1.5 rounded-xl text-[11px] font-mono text-slate-300 truncate flex-1 select-all">
              {currentStoreUrl}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(currentStoreUrl)}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition-colors active-press shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-0.5">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 py-2 rounded-xl bg-[#242D40] hover:bg-[#2F3B54] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors active-press"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>พิมพ์ป้ายตั้งโต๊ะ</span>
            </button>
            <a
              href={currentStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2 rounded-xl bg-[#242D40] hover:bg-[#2F3B54] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors active-press"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              <span>เปิดทดสอบ</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
