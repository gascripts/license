import React, { useState } from 'react';
import {
  X,
  TrendingUp,
  CupSoda,
  QrCode,
  Banknote,
  Clock,
  RotateCcw,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  AlertTriangle,
  Printer,
  History,
  Plus,
  Save,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { sound } from '../utils/audio';
import { useApp } from '../context/AppContext';
import { printShiftSummaryTicket } from '../utils/escposPrinter';

export default function ShiftReportModal({ isOpen, onClose, orders = [] }) {
  const {
    currentStore,
    branches,
    activeBranchId,
    staffAuth,
    currentShift,
    shiftHistory,
    addCashTransaction,
    closeCurrentShift,
    openNewShift
  } = useApp();

  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'cash_in_out' | 'close_shift' | 'history'

  // Cash In / Out Form
  const [cashTxType, setCashTxType] = useState('in'); // 'in' | 'out'
  const [cashTxAmount, setCashTxAmount] = useState('');
  const [cashTxReason, setCashTxReason] = useState('');

  // Close Shift Reconciliation Form
  const [countedActualCash, setCountedActualCash] = useState('');
  const [closeNote, setCloseNote] = useState('');
  const [lastClosedRecord, setLastClosedRecord] = useState(null);

  if (!isOpen) return null;

  // Filter orders for the current active shift
  const shiftOrders = orders.filter((o) => {
    if (!currentShift?.openedAt) return true;
    return new Date(o.createdAt).getTime() >= new Date(currentShift.openedAt).getTime();
  });

  const totalRevenue = shiftOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalCups = shiftOrders.reduce(
    (sum, o) => sum + o.items.reduce((iSum, item) => iSum + (item.quantity || 1), 0),
    0
  );

  const cashOrders = shiftOrders.filter((o) => o.paymentMethod === 'cash');
  const promptPayOrders = shiftOrders.filter((o) => o.paymentMethod === 'promptpay');
  const deliveryOrders = shiftOrders.filter((o) => o.orderChannel && o.orderChannel !== 'pos');

  const cashSales = cashOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const promptPaySales = promptPayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const deliverySales = deliveryOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const totalCashIn = (currentShift?.cashTransactions || [])
    .filter((t) => t.type === 'in')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCashOut = (currentShift?.cashTransactions || [])
    .filter((t) => t.type === 'out')
    .reduce((sum, t) => sum + t.amount, 0);

  // Expected Cash in Drawer
  const expectedCashInDrawer = (currentShift?.openingFloat || 0) + cashSales + totalCashIn - totalCashOut;
  const actualCountedNum = Number(countedActualCash) || 0;
  const discrepancy = actualCountedNum - expectedCashInDrawer;

  const handleAddCashTx = (e) => {
    e.preventDefault();
    if (!cashTxAmount || Number(cashTxAmount) <= 0) return;
    addCashTransaction({
      type: cashTxType,
      amount: Number(cashTxAmount),
      reason: cashTxReason,
      staffName: staffAuth?.user || 'แคชเชียร์'
    });
    setCashTxAmount('');
    setCashTxReason('');
    setActiveTab('summary');
  };

  const handleExecuteCloseShift = (e) => {
    e.preventDefault();
    const record = closeCurrentShift({
      actualCashCount: actualCountedNum,
      note: closeNote,
      closedBy: staffAuth?.user || 'แคชเชียร์'
    });
    setLastClosedRecord(record);
    setCountedActualCash('');
    setCloseNote('');
  };

  const handlePrintCurrentShiftTicket = () => {
    sound.tap();
    const record = {
      id: currentShift?.id,
      openedAt: currentShift?.openedAt,
      closedAt: new Date().toISOString(),
      openedBy: currentShift?.openedBy,
      closedBy: staffAuth?.user || currentShift?.openedBy,
      openingFloat: currentShift?.openingFloat || 0,
      cashSales,
      promptPaySales,
      deliverySales,
      totalCashIn,
      totalCashOut,
      expectedCash: expectedCashInDrawer,
      actualCash: countedActualCash ? actualCountedNum : expectedCashInDrawer,
      discrepancy: countedActualCash ? discrepancy : 0,
      totalOrdersCount: shiftOrders.length,
      totalRevenue
    };
    printShiftSummaryTicket({
      storeName: currentStore?.storeName || 'ร้านชาสยาม Siam Tea',
      branchName: activeBranch?.name || 'สาขาหลัก',
      shiftRecord: record
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="bg-[#121622] border border-[#2A344A] rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#242C3E] bg-[#161B2B]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                ระบบจัดการกะ & กระทบยอดเงินสด (Cash Float & Shift)
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>เปิดกะ: {new Date(currentShift?.openedAt).toLocaleTimeString('th-TH')} ({currentShift?.openedBy})</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold">เงินทอนเริ่ม {currentShift?.openingFloat || 0}฿</span>
              </div>
            </div>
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#242C3E] bg-[#141824] px-4 pt-2 gap-2 overflow-x-auto no-scrollbar text-xs font-bold">
          <button
            onClick={() => {
              sound.tap();
              setActiveTab('summary');
            }}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'summary'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>สรุปยอดกะปัจจุบัน</span>
          </button>

          <button
            onClick={() => {
              sound.tap();
              setActiveTab('cash_in_out');
            }}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'cash_in_out'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Banknote className="w-4 h-4" />
            <span>นำเงินเข้า/ออกเก๊ะ (In/Out)</span>
            {(currentShift?.cashTransactions || []).length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-400 text-[10px]">
                {currentShift.cashTransactions.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              sound.tap();
              setActiveTab('close_shift');
            }}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'close_shift'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>ปิดกะ & กระทบยอดเงินสด</span>
          </button>

          <button
            onClick={() => {
              sound.tap();
              setActiveTab('history');
            }}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'history'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>ประวัติปิดกะ ({shiftHistory.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* ================= TAB 1: SUMMARY ================= */}
          {activeTab === 'summary' && (
            <div className="space-y-5">
              {/* Cash Reconciliation Calculation Banner */}
              <div className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2.5">
                  <span className="font-bold text-sm text-white flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-emerald-400" />
                    <span>เงินสดในเก๊ะที่คำนวณได้ (Expected Cash in Drawer)</span>
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-emerald-400 tabular-nums">
                    {expectedCashInDrawer} ฿
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-slate-300">
                  <div className="bg-[#121622] p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400">เงินทอนเริ่มกะ</div>
                    <div className="text-sm font-bold text-white tabular-nums mt-0.5">
                      +{currentShift?.openingFloat || 0} ฿
                    </div>
                  </div>

                  <div className="bg-[#121622] p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400">ยอดขายเงินสดหน้าร้าน</div>
                    <div className="text-sm font-bold text-emerald-400 tabular-nums mt-0.5">
                      +{cashSales} ฿
                    </div>
                  </div>

                  <div className="bg-[#121622] p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400">นำเงินเข้า (+In)</div>
                    <div className="text-sm font-bold text-sky-400 tabular-nums mt-0.5">
                      +{totalCashIn} ฿
                    </div>
                  </div>

                  <div className="bg-[#121622] p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400">เบิกเงินออก (-Out)</div>
                    <div className="text-sm font-bold text-rose-400 tabular-nums mt-0.5">
                      -{totalCashOut} ฿
                    </div>
                  </div>
                </div>
              </div>

              {/* Total Revenue & Channel Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-400 mb-1">ยอดขายรวมทั้งสิ้น</div>
                  <div className="text-xl font-black text-amber-400 tabular-nums">{totalRevenue} ฿</div>
                  <div className="text-[10px] text-slate-500 mt-1">{shiftOrders.length} ออเดอร์ ({totalCups} แก้ว)</div>
                </div>

                <div className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                    <Banknote className="w-3.5 h-3.5 text-emerald-400" /> เงินสดหน้าร้าน
                  </div>
                  <div className="text-lg font-black text-white tabular-nums">{cashSales} ฿</div>
                  <div className="text-[10px] text-slate-500 mt-1">{cashOrders.length} บิล</div>
                </div>

                <div className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5 text-purple-400" /> พร้อมเพย์ QR
                  </div>
                  <div className="text-lg font-black text-white tabular-nums">{promptPaySales} ฿</div>
                  <div className="text-[10px] text-slate-500 mt-1">{promptPayOrders.length} บิล</div>
                </div>

                <div className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                    <CupSoda className="w-3.5 h-3.5 text-sky-400" /> เดลิเวอรี่
                  </div>
                  <div className="text-lg font-black text-white tabular-nums">{deliverySales} ฿</div>
                  <div className="text-[10px] text-slate-500 mt-1">{deliveryOrders.length} บิล</div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handlePrintCurrentShiftTicket}
                  className="px-4 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-bold text-xs flex items-center gap-1.5 active-press transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>พิมพ์สลิปรายงานกะ (Thermal Ticket)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cash_in_out')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs flex items-center gap-1.5 active-press transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>นำเงินสดเข้า/ออกเก๊ะ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('close_shift')}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 active-press transition-colors ml-auto shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>ปิดกะ & นับเงินสดกระทบยอด →</span>
                </button>
              </div>

              {/* Recent Orders in Shift */}
              <div className="space-y-2 pt-2">
                <div className="font-bold text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>รายการขายในกะนี้ ({shiftOrders.length} ออเดอร์)</span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {shiftOrders.slice(0, 20).map((ord, idx) => (
                    <div
                      key={idx}
                      className="bg-[#181D2C] border border-[#252E42] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{ord.queueNo || ord.orderNo}</span>
                        <span className="text-slate-400">{ord.displayDate || ord.date}</span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-300">
                          {ord.paymentMethod === 'cash' ? 'เงินสด' : 'พร้อมเพย์'}
                        </span>
                        {ord.channelName && (
                          <span className="px-1.5 py-0.2 rounded bg-purple-500/15 text-[10px] text-purple-300">
                            {ord.channelName}
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-amber-400 font-mono">{ord.totalAmount} ฿</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: CASH IN / OUT ================= */}
          {activeTab === 'cash_in_out' && (
            <div className="space-y-5">
              <form onSubmit={handleAddCashTx} className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-4 sm:p-5 space-y-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-emerald-400" />
                  <span>บันทึกการนำเงินสดเข้า / เบิกเงินสดออกจากเก๊ะ</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCashTxType('in')}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      cashTxType === 'in'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500'
                        : 'bg-[#121622] border-slate-700 text-slate-400'
                    }`}
                  >
                    <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                    <span>1. นำเงินสดเข้าเก๊ะ (+Cash In)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCashTxType('out')}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      cashTxType === 'out'
                        ? 'bg-rose-600/20 border-rose-500 text-rose-400 ring-1 ring-rose-500'
                        : 'bg-[#121622] border-slate-700 text-slate-400'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4 text-rose-400" />
                    <span>2. เบิกเงินสดออก (-Cash Out)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1 font-semibold text-xs">จำนวนเงิน (บาท) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={cashTxAmount}
                      onChange={(e) => setCashTxAmount(e.target.value)}
                      placeholder="เช่น 300"
                      className="w-full bg-[#121622] border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1 font-semibold text-xs">สาเหตุ / บันทึกโน้ต</label>
                    <input
                      type="text"
                      value={cashTxReason}
                      onChange={(e) => setCashTxReason(e.target.value)}
                      placeholder={cashTxType === 'in' ? 'เช่น เติมเงินทอนย่อย' : 'เช่น ซื้อน้ำแข็งฉุกเฉิน, จ่ายค่าส่ง'}
                      className="w-full bg-[#121622] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs active-press transition-colors shadow-sm"
                >
                  บันทึกรายการเงินสด
                </button>
              </form>

              {/* Transactions List */}
              <div className="space-y-2">
                <div className="font-bold text-xs text-slate-400">รายการเงินสดเข้า/ออกในกะนี้ ({currentShift?.cashTransactions?.length || 0})</div>
                {(currentShift?.cashTransactions || []).length === 0 ? (
                  <div className="p-6 bg-[#181D2C] border border-[#252E42] rounded-xl text-center text-slate-500">
                    ยังไม่มีรายการนำเงินเข้าหรือเบิกเงินสดในกะนี้
                  </div>
                ) : (
                  <div className="space-y-2">
                    {currentShift.cashTransactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                              tx.type === 'in' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {tx.type === 'in' ? '+' : '-'}
                          </div>
                          <div>
                            <div className="font-bold text-white">{tx.reason}</div>
                            <div className="text-[10px] text-slate-400">
                              {tx.timeFormatted} • โดย {tx.staff}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-black font-mono text-sm ${
                            tx.type === 'in' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {tx.type === 'in' ? '+' : '-'}{tx.amount} ฿
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 3: CLOSE SHIFT RECONCILIATION ================= */}
          {activeTab === 'close_shift' && (
            <div className="space-y-5">
              {lastClosedRecord ? (
                <div className="bg-[#181D2C] border border-emerald-500/40 rounded-2xl p-5 text-center space-y-3 animate-in zoom-in-95">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-base font-bold text-white">ปิดกะและกระทบยอดเงินสดเรียบร้อยแล้ว!</h3>
                  <p className="text-xs text-slate-300">
                    กะถูกปิดสมบูรณ์และบันทึกลงประวัติกะเรียบร้อย ระบบพร้อมเปิดกะใหม่ทันที
                  </p>
                  <div className="flex justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        printShiftSummaryTicket({
                          storeName: currentStore?.storeName || 'IAM POS',
                          branchName: activeBranch?.name || 'สาขาหลัก',
                          shiftRecord: lastClosedRecord
                        });
                      }}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" />
                      <span>พิมพ์สลิปสรุปปิดกะ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLastClosedRecord(null);
                        setActiveTab('summary');
                      }}
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-xl"
                    >
                      กลับหน้ารายงาน
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleExecuteCloseShift} className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="border-b border-slate-700 pb-3">
                    <h3 className="font-bold text-sm text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-500" />
                      <span>ขั้นตอนการกระทบยอดเงินสดตอนปิดกะ (Cash Drawer Count)</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      ให้แคชเชียร์นับเงินสดทั้งหมดที่อยู่ในเก๊ะจริง แล้วกรอกลงในช่องด้านล่างเพื่อตรวจสอบผลต่าง
                    </p>
                  </div>

                  {/* Calculations Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-[#121622] p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">เงินสดที่ควรมีตามระบบ</div>
                      <div className="text-base font-black text-emerald-400 tabular-nums mt-0.5">
                        {expectedCashInDrawer} ฿
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">(เงินทอน + ยอดขายสด + เข้า - ออก)</div>
                    </div>

                    <div className="bg-[#121622] p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">เงินสดที่นับได้จริงในเก๊ะ</div>
                      <div className="text-base font-black text-white tabular-nums mt-0.5">
                        {actualCountedNum} ฿
                      </div>
                    </div>

                    <div
                      className={`p-3 rounded-xl border ${
                        discrepancy === 0
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                          : discrepancy > 0
                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                          : 'bg-rose-500/10 border-rose-500/40 text-rose-400'
                      }`}
                    >
                      <div className="text-[10px]">ผลการกระทบยอด</div>
                      <div className="text-base font-black tabular-nums mt-0.5">
                        {discrepancy === 0
                          ? '✓ เงินตรงพอดี'
                          : discrepancy > 0
                          ? `+${discrepancy} ฿ (เงินเกิน)`
                          : `${discrepancy} ฿ (เงินขาด)`}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-bold text-xs">
                      กรอกจำนวนเงินสดที่นับได้จริง (บาท) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={countedActualCash}
                      onChange={(e) => setCountedActualCash(e.target.value)}
                      placeholder="เช่น 3800"
                      className="w-full bg-[#121622] border border-slate-700 rounded-xl px-3 py-2.5 text-base font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1 font-semibold text-xs">หมายเหตุปิดกะ (ถ้ามี)</label>
                    <textarea
                      rows="2"
                      value={closeNote}
                      onChange={(e) => setCloseNote(e.target.value)}
                      placeholder="เช่น เงินทอนเหลือครบ, มีเบิกซื้อน้ำแข็งใบเสร็จแนบในเก๊ะ"
                      className="w-full bg-[#121622] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm active-press transition-colors shadow-md shadow-amber-500/20"
                  >
                    🔒 ยืนยันปิดกะและกระทบยอดเงินสด
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ================= TAB 4: SHIFT HISTORY ================= */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="font-bold text-xs text-slate-400">ประวัติการปิดกะทั้งหมด ({shiftHistory.length} กะ)</div>
              {shiftHistory.length === 0 ? (
                <div className="p-8 bg-[#181D2C] border border-[#252E42] rounded-xl text-center text-slate-500">
                  ยังไม่มีประวัติการปิดกะในระบบ
                </div>
              ) : (
                shiftHistory.map((s) => (
                  <div
                    key={s.id}
                    className="bg-[#181D2C] border border-[#252E42] rounded-xl p-3.5 space-y-2 hover:border-slate-600 transition-all text-xs"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-bold text-white text-sm">
                          กะ {new Date(s.closedAt).toLocaleDateString('th-TH')} ({new Date(s.openedAt).toLocaleTimeString('th-TH')} - {new Date(s.closedAt).toLocaleTimeString('th-TH')})
                        </span>
                        <div className="text-[11px] text-slate-400">
                          ปิดกะโดย: <strong>{s.closedBy}</strong> • ยอดขายรวม: <strong className="text-amber-400">{s.totalRevenue}฿</strong> ({s.totalOrdersCount} บิล)
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          printShiftSummaryTicket({
                            storeName: currentStore?.storeName || 'IAM POS',
                            branchName: activeBranch?.name || 'สาขาหลัก',
                            shiftRecord: s
                          });
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 transition-colors"
                        title="พิมพ์สลิปสรุปกะ"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-700/60 text-[11px]">
                      <div>
                        <span className="text-slate-400">เงินทอนเริ่ม: </span>
                        <span className="font-bold text-white font-mono">{s.openingFloat}฿</span>
                      </div>
                      <div>
                        <span className="text-slate-400">เงินสดที่ควรมี: </span>
                        <span className="font-bold text-white font-mono">{s.expectedCash}฿</span>
                      </div>
                      <div>
                        <span className="text-slate-400">เงินสดที่นับได้: </span>
                        <span className="font-bold text-white font-mono">{s.actualCash}฿</span>
                      </div>
                      <div>
                        <span className="text-slate-400">ผลต่าง: </span>
                        <span
                          className={`font-black font-mono ${
                            (s.discrepancy || 0) === 0
                              ? 'text-emerald-400'
                              : (s.discrepancy || 0) > 0
                              ? 'text-sky-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {(s.discrepancy || 0) === 0 ? '✓ เงินตรง' : `${s.discrepancy > 0 ? '+' : ''}${s.discrepancy}฿`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#242C3E] bg-[#161B2B] flex items-center justify-between text-xs">
          <span className="text-slate-400">
            สาขา: <strong>{activeBranch?.name}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              sound.tap();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
