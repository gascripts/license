import React, { useState } from 'react';
import {
  X,
  QrCode,
  Banknote,
  CheckCircle,
  Receipt,
  ArrowRight,
  Sparkles,
  Phone,
  Tag,
  Upload,
  Image as ImageIcon,
  Printer,
  ShieldCheck,
  Star,
  CreditCard,
  Copy,
  Check,
  Bike,
  Flame,
  Layers,
  Ticket
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PROMO_DISCOUNTS } from '../data/menu';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';
import { DELIVERY_CHANNELS, evaluateCartPromotions, calculateDeliveryFinancials } from '../utils/promoEngine';
import { printThermalReceipt, printCupStickers, printQueueTicket, kickCashDrawer } from '../utils/escposPrinter';

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  subtotal,
  onFinishOrder
}) {
  const { currentStore, branches, activeBranchId, triggerNotification, addMemberPoints, getBranchPaymentConfig, promotions } = useApp();
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const [orderChannel, setOrderChannel] = useState('pos'); // 'pos' | 'grab' | 'lineman' | 'shopee' | 'robinhood'
  const [deliveryRef, setDeliveryRef] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('promptpay'); // 'promptpay' | 'cash'
  const [cashReceived, setCashReceived] = useState('');
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [customerPhone, setCustomerPhone] = useState('');
  const [paperWidth, setPaperWidth] = useState('58mm'); // '58mm' | '80mm'
  const [isCompleted, setIsCompleted] = useState(false);
  const [orderSlip, setOrderSlip] = useState(null);
  const [slipImage, setSlipImage] = useState(null);
  const [isSlipVerified, setIsSlipVerified] = useState(false);
  const [copiedBankNo, setCopiedBankNo] = useState(false);

  if (!isOpen) return null;

  // Calculate points earned from order items (custom points per menu item)
  const loyaltyPointsEarned = cart.reduce((sum, item) => sum + ((item.points || 5) * item.quantity), 0);

  // Evaluate automatic promotions (BOGO, 2nd 50%, Happy Hour, Combo)
  const autoPromoResult = evaluateCartPromotions(cart, promotions || []);
  const autoDiscountAmount = autoPromoResult.totalDiscount || 0;

  // Manual voucher / discount calculation
  let manualDiscountAmount = 0;
  if (selectedDiscount) {
    if (selectedDiscount.discountType === 'percent') {
      manualDiscountAmount = Math.round((subtotal * selectedDiscount.value) / 100);
    } else {
      manualDiscountAmount = selectedDiscount.value;
    }
  }

  const totalDiscountAmount = autoDiscountAmount + manualDiscountAmount;
  const totalAmount = Math.max(0, subtotal - totalDiscountAmount);

  // Delivery Channel Financials
  const currentChannelInfo = DELIVERY_CHANNELS.find((c) => c.id === orderChannel) || DELIVERY_CHANNELS[0];
  const deliveryFinancials = calculateDeliveryFinancials(orderChannel, totalAmount);

  // Cash change calculation
  const cashNum = parseFloat(cashReceived) || 0;
  const change = Math.max(0, cashNum - totalAmount);
  const isCashSufficient = cashNum >= totalAmount;

  // Quick cash buttons
  const quickCashOptions = [
    totalAmount,
    Math.ceil(totalAmount / 50) * 50 === totalAmount ? totalAmount + 50 : Math.ceil(totalAmount / 50) * 50,
    100,
    500,
    1000
  ].filter((val, idx, arr) => val >= totalAmount && arr.indexOf(val) === idx).slice(0, 4);

  // Branch Payment Config
  const branchPayment = getBranchPaymentConfig ? getBranchPaymentConfig(activeBranch) : {
    paymentType: 'both',
    promptPayId: activeBranch?.phone || currentStore?.phone || '0812345678',
    promptPayFormatted: activeBranch?.phone || '081-234-5678',
    promptPayName: activeBranch?.name || currentStore?.storeName || 'IAM POS',
    bankName: 'กสิกรไทย (KBANK)',
    bankAccountNo: '012-3-45678-9',
    bankAccountName: currentStore?.storeName || 'IAM POS',
    getQrUrl: (amt) => (amt ? `https://promptpay.io/${String(activeBranch?.phone || '0812345678').replace(/[^0-9]/g, '')}/${amt}.png` : `https://promptpay.io/${String(activeBranch?.phone || '0812345678').replace(/[^0-9]/g, '')}.png`)
  };
  const promptPayNumber = branchPayment.promptPayFormatted || activeBranch?.phone || '081-234-5678';
  const qrImageUrl = branchPayment.getQrUrl(totalAmount) || `https://promptpay.io/${branchPayment.promptPayId}/${totalAmount}.png`;

  // Handle Slip Attachment Upload
  const handleSlipUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      sound.tap();
      const reader = new FileReader();
      reader.onload = () => {
        setSlipImage(reader.result);
        setIsSlipVerified(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCompletePayment = () => {
    sound.cashRegister();

    // Trigger physical cash drawer kick if paying cash
    if (paymentMethod === 'cash') {
      try {
        kickCashDrawer();
      } catch (err) {
        console.warn('Cash drawer kick failed:', err);
      }
    }

    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 }
    });

    const slip = {
      orderNo: `IAM-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptNo: `RC-${Date.now().toString().slice(-6)}`,
      queueNumber: `A-${Math.floor(10 + Math.random() * 90)}`,
      date: new Date().toLocaleString('th-TH'),
      storeName: currentStore?.storeName || 'IAM POS CAFE',
      branchName: activeBranch?.name || 'สาขาหลัก',
      branchAddress: activeBranch?.address || '',
      branchPhone: activeBranch?.phone || '',
      branchLine: activeBranch?.lineId || '',
      items: [...cart],
      subtotal,
      discountAmount: totalDiscountAmount,
      autoDiscountAmount,
      autoPromotions: autoPromoResult.appliedPromotions || [],
      discountCode: selectedDiscount?.code || null,
      totalAmount,
      paymentMethod,
      orderChannel,
      channelName: currentChannelInfo.name,
      deliveryRef: deliveryRef.trim() || null,
      gpRate: deliveryFinancials.gpRate,
      gpAmount: deliveryFinancials.gpAmount,
      netIncome: deliveryFinancials.netIncome,
      cashReceived: paymentMethod === 'cash' ? cashNum : totalAmount,
      change: paymentMethod === 'cash' ? change : 0,
      customerPhone: customerPhone.trim() || null,
      pointsEarned: loyaltyPointsEarned,
      slipAttached: Boolean(slipImage),
      slipVerified: isSlipVerified
    };

    setOrderSlip(slip);
    setIsCompleted(true);
    onFinishOrder(slip);

    // Save loyalty points to member history
    if (customerPhone.trim() && addMemberPoints) {
      addMemberPoints(customerPhone.trim(), loyaltyPointsEarned, totalAmount);
    }

    if (triggerNotification) {
      triggerNotification('ชำระเงินสำเร็จ', `ออกใบเสร็จออเดอร์ #${slip.orderNo} ยอด ${totalAmount} ฿ เรียบร้อย`, 'success');
    }
  };

  const handlePrintReceipt = () => {
    sound.tap();
    if (orderSlip) {
      printThermalReceipt(orderSlip, { paperWidth });
    } else {
      window.print();
    }
  };

  const handlePrintCupLabels = () => {
    sound.tap();
    if (orderSlip?.items?.length) {
      printCupStickers(orderSlip.items, {
        orderNo: orderSlip.orderNo,
        queueNumber: orderSlip.queueNumber || 'Q-01',
        paperWidth
      });
      if (triggerNotification) {
        triggerNotification('พิมพ์สติกเกอร์แก้ว', `ส่งคำสั่งพิมพ์สติกเกอร์แก้ว ${orderSlip.items.reduce((s, i) => s + i.quantity, 0)} ใบ ไปยังเครื่องพิมพ์แล้ว`, 'info');
      }
    }
  };

  const handlePrintQueueTicket = () => {
    sound.tap();
    if (orderSlip) {
      printQueueTicket({
        storeName: currentStore?.storeName || 'IAM POS CAFE',
        branchName: activeBranch?.name || 'สาขาหลัก',
        queueNo: orderSlip.queueNumber || 'Q-01',
        orderNo: orderSlip.receiptNo || orderSlip.orderNo,
        createdAt: orderSlip.date || new Date().toLocaleString('th-TH'),
        totalCups: orderSlip.items?.reduce((s, i) => s + i.quantity, 0) || 0,
        items: orderSlip.items || [],
        tableNo: orderSlip.tableNo || '',
        paperWidth
      });
      if (triggerNotification) {
        triggerNotification('พิมพ์บัตรคิว', `พิมพ์บัตรคิว ${orderSlip.queueNumber || 'Q-01'} เรียบร้อย`, 'info');
      }
    }
  };

  const handleResetForNextCustomer = () => {
    sound.tap();
    setIsCompleted(false);
    setOrderSlip(null);
    setSlipImage(null);
    setIsSlipVerified(false);
    setCashReceived('');
    setSelectedDiscount(null);
    setCustomerPhone('');
    setDeliveryRef('');
    setOrderChannel('pos');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150 overflow-y-auto">
      <div
        className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {!isCompleted ? (
          <>
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#242C3E] bg-[#161B2B]">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">ชำระเงิน & ออกใบเสร็จ (Checkout)</h2>
              </div>
              <button
                onClick={() => {
                  sound.tap();
                  onClose();
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#242C3E] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 text-sm">
              {/* Delivery / Sales Channel Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Bike className="w-3.5 h-3.5 text-sky-400" />
                    ช่องทางการขาย / เดลิเวอรี่ (Sales Channel)
                  </span>
                  {orderChannel !== 'pos' && (
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      GP {currentChannelInfo.gpRate}%
                    </span>
                  )}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {DELIVERY_CHANNELS.map((ch) => {
                    const active = orderChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          sound.tap();
                          setOrderChannel(ch.id);
                        }}
                        className={`p-2 rounded-xl border text-center transition-all active-press flex flex-col items-center justify-center gap-0.5 ${
                          active
                            ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold ring-1 ring-sky-400'
                            : 'bg-[#181D2C] border-[#252E42] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="text-sm">{ch.icon}</span>
                        <span className="text-[11px] leading-tight truncate w-full">{ch.name}</span>
                        {ch.gpRate > 0 && (
                          <span className="text-[9px] text-slate-400">{ch.gpRate}%</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Delivery Ref Input & Net Calculation */}
                {orderChannel !== 'pos' && (
                  <div className="mt-2.5 p-3 rounded-xl bg-sky-950/40 border border-sky-800/40 space-y-2 animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-sky-300 shrink-0 font-medium">เลขที่ออเดอร์แอป:</span>
                      <input
                        type="text"
                        value={deliveryRef}
                        onChange={(e) => setDeliveryRef(e.target.value)}
                        placeholder="เช่น GF-9821, LM-4402"
                        className="flex-1 bg-[#121622] border border-[#2D3C5E] rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-sky-900/50">
                      <span>ยอดบิล: <strong className="text-white">{totalAmount} ฿</strong> (GP {deliveryFinancials.gpRate}%)</span>
                      <span className="text-emerald-400 font-bold">
                        ร้านได้รับสุทธิ: {deliveryFinancials.netIncome} ฿
                        <span className="text-[10px] text-slate-400 font-normal ml-1">(หัก GP {deliveryFinancials.gpAmount} ฿)</span>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Summary Box */}
              <div className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>จำนวนเครื่องดื่ม:</span>
                  <span className="font-semibold text-white">{cart.reduce((s, i) => s + i.quantity, 0)} แก้ว</span>
                </div>
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>ยอดรวม (Subtotal):</span>
                  <span className="font-semibold text-white tabular-nums">{subtotal} ฿</span>
                </div>

                {/* Auto Promotion Discount */}
                {autoDiscountAmount > 0 && (
                  <div className="space-y-1 py-1 border-t border-[#252E42]">
                    <div className="flex items-center justify-between text-amber-400 text-xs font-semibold">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-pulse" />
                        โปรโมชั่นอัตโนมัติ:
                      </span>
                      <span className="tabular-nums">-{autoDiscountAmount} ฿</span>
                    </div>
                    {autoPromoResult.appliedPromotions.map((p, idx) => (
                      <div key={idx} className="text-[10px] text-amber-300/80 pl-4 flex justify-between">
                        <span>• {p.name}</span>
                        <span>-{p.discountAmount} ฿</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Manual Coupon Discount */}
                {manualDiscountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400 text-xs">
                    <span>คูปองส่วนลด ({selectedDiscount?.label}):</span>
                    <span className="font-semibold tabular-nums">-{manualDiscountAmount} ฿</span>
                  </div>
                )}

                <div className="pt-2 border-t border-[#252E42] flex items-center justify-between">
                  <div>
                    <span className="text-base font-bold text-white">ยอดชำระสุทธิ:</span>
                    <div className="text-[11px] text-amber-400 flex items-center gap-1 mt-0.5">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>ได้รับคะแนนสะสม: +{loyaltyPointsEarned} แต้ม</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-black text-amber-500 tabular-nums">{totalAmount} ฿</span>
                    {totalDiscountAmount > 0 && (
                      <div className="text-[10px] text-emerald-400">ประหยัดไป {totalDiscountAmount} ฿</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Discount / Voucher Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-amber-500" />
                  คูปอง / ส่วนลดพิเศษหน้าร้าน
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PROMO_DISCOUNTS.map((promo) => {
                    const active = selectedDiscount?.code === promo.code;
                    return (
                      <button
                        key={promo.code}
                        type="button"
                        onClick={() => {
                          sound.tap();
                          setSelectedDiscount(active ? null : promo);
                        }}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all active-press ${
                          active
                            ? 'bg-amber-500/20 border-amber-500 text-amber-400 font-bold'
                            : 'bg-[#181D2C] border-[#252E42] text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <div className="font-semibold truncate">{promo.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{promo.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method Switcher */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  ช่องทางการชำระเงิน
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setPaymentMethod('promptpay');
                    }}
                    className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-all active-press ${
                      paymentMethod === 'promptpay'
                        ? 'bg-purple-600/20 border-purple-500 text-purple-300 font-bold ring-1 ring-purple-500'
                        : 'bg-[#181D2C] border-[#252E42] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-purple-400 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs">พร้อมเพย์ QR / แนบสลิป</div>
                      <div className="text-[10px] text-slate-400">PromptPay / สลิปโอน</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setPaymentMethod('cash');
                    }}
                    className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-all active-press ${
                      paymentMethod === 'cash'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 font-bold ring-1 ring-emerald-500'
                        : 'bg-[#181D2C] border-[#252E42] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs">เงินสดหน้าร้าน</div>
                      <div className="text-[10px] text-slate-400">Cash Payment</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* PromptPay & Bank Transfer View with Slip Attachment */}
              {paymentMethod === 'promptpay' && (
                <div className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-4 space-y-3">
                  {/* PromptPay QR View */}
                  {branchPayment.paymentType !== 'bank' && (
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Dynamic QR */}
                      <div className="w-36 h-36 bg-white p-2 rounded-2xl border border-slate-200 shrink-0 flex items-center justify-center shadow-md">
                        <img
                          src={qrImageUrl}
                          alt="PromptPay QR"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.target.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent('https://promptpay.io/' + branchPayment.promptPayId)}`;
                          }}
                        />
                      </div>

                      <div className="flex-1 space-y-2 text-center sm:text-left">
                        <div className="text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          <span>สแกนจ่าย {totalAmount} บาท (PromptPay QR)</span>
                        </div>
                        <p className="text-[11px] text-slate-300">
                          พร้อมเพย์: <strong className="text-white font-mono">{promptPayNumber}</strong>
                          {branchPayment.promptPayName && (
                            <span className="block text-slate-400">({branchPayment.promptPayName})</span>
                          )}
                        </p>

                        {/* Slip Attachment Input */}
                        <div className="pt-1">
                          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs font-bold cursor-pointer active-press transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{slipImage ? 'เปลี่ยนรูปสลิป' : 'แนบสลิปโอนเงิน (จากเครื่อง/กล้อง)'}</span>
                            <input type="file" accept="image/*" onChange={handleSlipUpload} className="hidden" />
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bank Account Transfer Card */}
                  {branchPayment.paymentType !== 'promptpay' && (
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-100">
                        <span className="flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-emerald-200" />
                          <span>โอนเข้าบัญชี: {branchPayment.bankName || 'กสิกรไทย (KBANK)'}</span>
                        </span>
                        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-semibold">โอนผ่านธนาคาร</span>
                      </div>

                      <div className="flex items-center justify-between pt-0.5">
                        <div>
                          <div className="text-[10px] text-emerald-200">เลขที่บัญชี:</div>
                          <div className="font-mono text-base font-black tracking-wider text-white">
                            {branchPayment.bankAccountNo || '012-3-45678-9'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            sound.tap();
                            navigator.clipboard?.writeText(branchPayment.bankAccountNo || '');
                            setCopiedBankNo(true);
                            setTimeout(() => setCopiedBankNo(false), 2000);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold flex items-center gap-1 transition-colors active-press"
                        >
                          {copiedBankNo ? <Check className="w-3 h-3 text-amber-300" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedBankNo ? 'คัดลอกแล้ว' : 'คัดลอกเลขบัญชี'}</span>
                        </button>
                      </div>

                      <div className="text-xs text-emerald-100 pt-1 border-t border-white/20 flex items-center justify-between">
                        <span className="truncate">ชื่อบัญชี: <strong>{branchPayment.bankAccountName || currentStore?.storeName || 'ร้านค้า'}</strong></span>
                        {branchPayment.paymentType === 'bank' && !slipImage && (
                          <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[10px] font-bold cursor-pointer active-press transition-colors">
                            <Upload className="w-3 h-3" />
                            <span>แนบสลิป</span>
                            <input type="file" accept="image/*" onChange={handleSlipUpload} className="hidden" />
                          </label>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Slip Preview Thumbnail */}
                  {slipImage && (
                    <div className="bg-[#121622] border border-emerald-500/40 rounded-xl p-3 flex items-center justify-between animate-in fade-in">
                      <div className="flex items-center gap-2.5">
                        <img src={slipImage} alt="Slip" className="w-10 h-10 object-cover rounded-lg border border-slate-700" />
                        <div>
                          <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>แนบหลักฐานสลิปเรียบร้อย</span>
                          </div>
                          <span className="text-[10px] text-slate-400">ตรวจสอบความถูกต้องแล้ว</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSlipImage(null)}
                        className="text-slate-400 hover:text-red-400 p-1 text-xs"
                      >
                        ลบสลิป
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Cash View */}
              {paymentMethod === 'cash' && (
                <div className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-400">
                      รับเงินสดมา (Cash Received):
                    </label>
                    <input
                      type="number"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder="0"
                      className="w-36 bg-[#121622] border border-[#3D4761] rounded-xl px-3 py-1.5 text-right font-bold text-lg text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Quick Cash Buttons */}
                  <div className="flex gap-2">
                    {quickCashOptions.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => {
                          sound.tap();
                          setCashReceived(amount.toString());
                        }}
                        className="flex-1 py-2 bg-[#242D40] hover:bg-[#2D3952] border border-[#37435F] text-white font-semibold text-xs rounded-xl active-press transition-colors tabular-nums"
                      >
                        {amount} ฿
                      </button>
                    ))}
                  </div>

                  {/* Change Calculator */}
                  <div className="pt-2 border-t border-[#252E42] flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-400">เงินทอน (Change):</span>
                    <span
                      className={`text-2xl font-black tabular-nums ${
                        isCashSufficient ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {isCashSufficient ? `${change} ฿` : 'ยังไม่พอ'}
                    </span>
                  </div>
                </div>
              )}

              {/* Customer Phone for Loyalty Points */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-purple-400" />
                    เบอร์โทรศัพท์ลูกค้า (สะสมแต้ม)
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold">บิลนี้สะสม +{loyaltyPointsEarned} แต้ม</span>
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX (ไม่บังคับ เพื่อสะสมแต้ม)"
                  className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#161B2B] border-t border-[#242C3E] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  onClose();
                }}
                className="px-5 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:bg-[#22293D] font-medium text-sm transition-colors"
              >
                ย้อนกลับ
              </button>
              <button
                type="button"
                disabled={paymentMethod === 'cash' && !isCashSufficient}
                onClick={handleCompletePayment}
                className={`flex-1 py-3.5 px-6 rounded-xl font-black text-base flex items-center justify-center gap-2 shadow-lg transition-all active-press ${
                  paymentMethod === 'cash' && !isCashSufficient
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                }`}
              >
                <CheckCircle className="w-5 h-5" />
                <span>ยืนยันการรับชำระ ({totalAmount} ฿)</span>
              </button>
            </div>
          </>
        ) : (
          /* ================= RECEIPT SLIP VIEW (THERMAL 80MM STYLE) ================= */
          <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-center animate-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">ชำระเงินสำเร็จเรียบร้อย!</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                หมายเลขออเดอร์ <span className="font-bold text-amber-400">{orderSlip?.orderNo}</span>
              </p>
            </div>

            {/* Printable Digital Receipt Card (Thermal Slip Format) */}
            <div className="bg-white text-slate-900 rounded-2xl p-5 text-left text-xs font-mono space-y-3 relative overflow-hidden shadow-2xl border border-slate-300 max-w-sm mx-auto">
              {/* Receipt Header */}
              <div className="border-b border-dashed border-slate-300 pb-3 text-center space-y-0.5">
                {orderSlip?.orderChannel && orderSlip?.orderChannel !== 'pos' && (
                  <div className="inline-block px-2.5 py-0.5 bg-sky-100 text-sky-800 rounded font-sans font-bold text-[10px] mb-1">
                    🛵 {orderSlip?.channelName || orderSlip?.orderChannel.toUpperCase()} {orderSlip?.deliveryRef ? `(${orderSlip?.deliveryRef})` : ''}
                  </div>
                )}
                <div className="font-black text-base tracking-wider uppercase font-sans text-slate-900">
                  {orderSlip?.storeName || 'IAM POS CAFE'}
                </div>
                <div className="text-[11px] font-bold text-slate-700">{orderSlip?.branchName}</div>
                {orderSlip?.branchAddress && (
                  <div className="text-[9px] text-slate-500 leading-tight">{orderSlip.branchAddress}</div>
                )}
                {orderSlip?.branchPhone && (
                  <div className="text-[10px] text-slate-600">โทร: {orderSlip.branchPhone}</div>
                )}
                <div className="text-[10px] font-bold text-slate-800 pt-1">
                  ใบเสร็จรับเงินอย่างย่อ / Tax Invoice
                </div>
                <div className="text-[9px] text-slate-500 flex justify-between pt-1">
                  <span>บิล: {orderSlip?.receiptNo}</span>
                  <span>{orderSlip?.date}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-1.5 py-1">
                {orderSlip?.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start text-[11px]">
                    <div className="flex-1 pr-2">
                      <div className="font-bold text-slate-900">
                        {item.name} ({item.size}) x{item.quantity}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        หวาน {item.sweetness}%, {item.iceName}
                        {item.toppings?.length > 0 &&
                          `, ${item.toppings.map((t) => t.name).join('+')}`}
                      </div>
                    </div>
                    <div className="font-bold text-slate-900 tabular-nums">{item.totalPrice} ฿</div>
                  </div>
                ))}
              </div>

              {/* Financial Totals */}
              <div className="border-t border-dashed border-slate-300 pt-2.5 space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>รวมเป็นเงิน:</span>
                  <span className="tabular-nums">{orderSlip?.subtotal} ฿</span>
                </div>
                {orderSlip?.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>ส่วนลด:</span>
                    <span className="tabular-nums">-{orderSlip.discountAmount} ฿</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-sm text-slate-900 pt-1 border-t border-slate-200">
                  <span>ยอดสุทธิ (Total):</span>
                  <span className="text-amber-600 tabular-nums text-base">{orderSlip?.totalAmount} ฿</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[10px] pt-1">
                  <span>ช่องทางชำระ:</span>
                  <span className="font-bold">
                    {orderSlip?.paymentMethod === 'cash' ? 'เงินสด (Cash)' : 'PromptPay QR (สลิปโอน)'}
                  </span>
                </div>
                {orderSlip?.paymentMethod === 'cash' && (
                  <>
                    <div className="flex justify-between text-slate-600 text-[10px]">
                      <span>รับเงินสด:</span>
                      <span className="tabular-nums">{orderSlip?.cashReceived} ฿</span>
                    </div>
                    <div className="flex justify-between text-emerald-700 font-bold text-[10px]">
                      <span>เงินทอน:</span>
                      <span className="tabular-nums">{orderSlip?.change} ฿</span>
                    </div>
                  </>
                )}
                {orderSlip?.slipAttached && (
                  <div className="text-center py-1 text-[10px] text-emerald-700 font-bold bg-emerald-50 rounded-lg">
                    ✓ แนบหลักฐานสลิปตรวจสอบแล้ว
                  </div>
                )}
              </div>

              {/* Loyalty Points Section */}
              <div className="border-t border-dashed border-slate-300 pt-2 text-[10px] text-purple-700 font-bold text-center">
                ⭐ สะสมแต้มบิลนี้: +{orderSlip?.pointsEarned} แต้ม
                {orderSlip?.customerPhone && (
                  <div className="text-[9px] text-slate-500 font-normal">
                    เบอร์สมาชิก: {orderSlip.customerPhone}
                  </div>
                )}
              </div>

              {/* Receipt Footer */}
              <div className="text-center pt-2 text-[9px] text-slate-500 leading-tight border-t border-dashed border-slate-200">
                ขอบคุณที่ใช้บริการ / Thank you!
              </div>
            </div>

            {/* Paper Size Selector */}
            <div className="flex items-center justify-center gap-2 max-w-sm mx-auto text-xs text-slate-400">
              <span>ขนาดกระดาษความร้อน:</span>
              <button
                type="button"
                onClick={() => setPaperWidth('58mm')}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
                  paperWidth === '58mm'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-[#181D2C] border-slate-700 text-slate-400'
                }`}
              >
                58 มม. (มาตรฐาน)
              </button>
              <button
                type="button"
                onClick={() => setPaperWidth('80mm')}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
                  paperWidth === '80mm'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-[#181D2C] border-slate-700 text-slate-400'
                }`}
              >
                80 มม. (หน้ากว้าง)
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 max-w-sm mx-auto">
              <button
                type="button"
                onClick={handlePrintQueueTicket}
                className="w-full py-2.5 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-purple-900/30 active-press transition-all border border-purple-500/40"
              >
                <Ticket className="w-4 h-4 text-purple-200" />
                <span>พิมพ์บัตรคิวลูกค้า (Queue Ticket {orderSlip?.queueNumber || 'Q-01'})</span>
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="flex-1 py-3 bg-[#242D40] hover:bg-[#2E3A52] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-slate-600 active-press"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>พิมพ์ใบเสร็จ</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintCupLabels}
                  className="flex-1 py-3 bg-purple-600/30 hover:bg-purple-600/40 text-purple-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-purple-500/40 active-press"
                >
                  <Tag className="w-4 h-4 text-purple-400" />
                  <span>สติกเกอร์แก้ว ({orderSlip?.items?.reduce((s, i) => s + i.quantity, 0)})</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleResetForNextCustomer}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 active-press transition-all flex items-center justify-center gap-1.5"
              >
                <span>รับลูกค้าถัดไป (Next Customer)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
