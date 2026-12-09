import React, { useState } from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import {
  Building2,
  FileText,
  Wrench,
  Bell,
  Sparkles,
  QrCode,
  Droplets,
  Zap,
  CheckCircle2,
  ChevronLeft,
  Key,
  Wifi,
  Plus,
  Send,
  Printer,
  Smartphone,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSound } from '../../utils/audio';

export const HotelResidentPortal = ({ slug, roomNumber }) => {
  const {
    hotels,
    navigate,
    markInvoicePaid,
    createMaintenance,
    setSelectedReceiptInvoice,
    showToast,
  } = useHotelPlatform();

  const hotel = hotels.find((h) => h.slug.toLowerCase() === slug.toLowerCase()) || hotels[0];
  const room = hotel.rooms?.find((r) => String(r.number).toLowerCase() === String(roomNumber).toLowerCase()) || hotel.rooms?.[0] || {
    number: roomNumber,
    name: 'Standard Room',
    waterMeterCurr: 10,
    waterMeterPrev: 5,
    elecMeterCurr: 120,
    elecMeterPrev: 90,
  };

  const tenant = room.tenant || {
    name: 'คุณผู้พักอาศัย (Resident)',
    phone: '08X-XXX-XXXX',
    checkInDate: '2026-01-01',
  };

  const [activeTab, setActiveTab] = useState('bills'); // bills, maintenance, announcements, services
  const [selectedInvoiceToPay, setSelectedInvoiceToPay] = useState(null);
  const [isPaying, setIsPaying] = useState(false);

  // Maintenance form state
  const [mCategory, setMCategory] = useState('แอร์ / ระบบปรับอากาศ');
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');

  const invoices = hotel.invoices?.filter((inv) => String(inv.roomNumber) === String(room.number)) || [];
  const pendingInvoices = invoices.filter((i) => i.status === 'pending');
  const paidInvoices = invoices.filter((i) => i.status === 'paid');

  const maintenanceList = hotel.maintenanceList?.filter((m) => String(m.roomNumber) === String(room.number)) || [];

  const handleSimulatePayment = (inv) => {
    setIsPaying(true);
    playSound('tap');

    setTimeout(() => {
      setIsPaying(false);
      markInvoicePaid(hotel.id, inv.id);
      setSelectedInvoiceToPay(null);
      playSound('success');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }, 1200);
  };

  const handleMaintenanceSubmit = (e) => {
    e.preventDefault();
    if (!mTitle.trim()) return;

    createMaintenance(hotel.id, {
      roomId: room.id,
      roomNumber: room.number,
      category: mCategory,
      title: mTitle,
      description: mDesc,
      reportedBy: `${tenant.name} (ห้อง ${room.number})`,
    });

    setMTitle('');
    setMDesc('');
  };

  const formatTHB = (amount) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(
      amount || 0
    );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white pb-20">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-2xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/=${hotel.slug}`)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
              title="กลับสู่หน้าโรงแรม"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg text-white">ห้อง {room.number}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Resident URL
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{hotel.name}</p>
            </div>
          </div>

          <button
            onClick={() => navigate(`/=${hotel.slug}`)}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-slate-800 text-xs font-semibold transition flex items-center gap-1.5"
          >
            <span>หน้าหลักที่พัก</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Resident Greeting Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> ผู้พักอาศัยปัจจุบัน (Active)
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                ยินดีต้อนรับ, {tenant.name}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                {hotel.name} • <strong className="text-indigo-400">ห้อง {room.number}</strong> ({room.name})
              </p>
            </div>

            {/* Digital Pass / Wi-Fi */}
            <div className="flex items-center gap-3 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Wifi className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">Wi-Fi ประจำห้อง</span>
                <p className="font-mono font-bold text-slate-100">LUM-{room.number}-5G</p>
                <span className="text-[10px] text-emerald-400">รหัสผ่าน: StayPass2026</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-800/80 text-xs">
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-slate-400 block">ยอดค้างชำระงวดนี้</span>
              <p className="text-2xl font-black text-white mt-0.5">
                {pendingInvoices.length > 0
                  ? formatTHB(pendingInvoices.reduce((a, b) => a + b.totalAmount, 0))
                  : '฿0'}
              </p>
              <span className={`text-[10px] font-semibold ${pendingInvoices.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {pendingInvoices.length > 0 ? `มี ${pendingInvoices.length} บิลรอชำระ` : '✓ ไม่มีหนี้ค้าง'}
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-blue-400 block font-semibold flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5" /> มิเตอร์น้ำประปา
              </span>
              <p className="text-2xl font-black text-blue-300 font-mono mt-0.5">
                {room.waterMeterCurr || 0}
              </p>
              <span className="text-[10px] text-slate-500">
                ใช้ไป {Math.max(0, (room.waterMeterCurr || 0) - (room.waterMeterPrev || 0))} หน่วย
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-amber-400 block font-semibold flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> มิเตอร์ไฟฟ้า
              </span>
              <p className="text-2xl font-black text-amber-300 font-mono mt-0.5">
                {room.elecMeterCurr || 0}
              </p>
              <span className="text-[10px] text-slate-500">
                ใช้ไป {Math.max(0, (room.elecMeterCurr || 0) - (room.elecMeterPrev || 0))} หน่วย
              </span>
            </div>
          </div>
        </div>

        {/* Feature Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
          <button
            onClick={() => {
              playSound('tap');
              setActiveTab('bills');
            }}
            className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'bills'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" /> บิลค่าเช่า & ค่าน้ำไฟ ({invoices.length})
          </button>
          <button
            onClick={() => {
              playSound('tap');
              setActiveTab('maintenance');
            }}
            className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'maintenance'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="w-4 h-4" /> แจ้งซ่อมออนไลน์ ({maintenanceList.length})
          </button>
          <button
            onClick={() => {
              playSound('tap');
              setActiveTab('announcements');
            }}
            className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'announcements'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-4 h-4" /> ประกาศที่พัก ({hotel.announcements?.length || 0})
          </button>
        </div>

        {/* TAB 1: BILLS & PAYMENTS */}
        {activeTab === 'bills' && (
          <div className="space-y-6">
            <h3 className="font-bold text-slate-100 text-base">บิลรอบปัจจุบันที่ต้องชำระ</h3>

            {pendingInvoices.length > 0 ? (
              <div className="space-y-4">
                {pendingInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                          รอการชำระเงิน
                        </span>
                        <span className="text-xs text-slate-400">เลขที่: {inv.id}</span>
                      </div>
                      <h4 className="text-lg font-bold text-white">{inv.month}</h4>

                      <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                        <span className="bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
                          ค่าห้อง: <strong>{formatTHB(inv.rentAmount)}</strong>
                        </span>
                        <span className="bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
                          ค่าน้ำ ({inv.waterUnits}u): <strong>{formatTHB(inv.waterTotal)}</strong>
                        </span>
                        <span className="bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
                          ค่าไฟ ({inv.elecUnits}u): <strong>{formatTHB(inv.elecTotal)}</strong>
                        </span>
                        <span className="bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
                          ส่วนกลาง: <strong>{formatTHB(inv.commonFee)}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col md:items-end gap-2 shrink-0">
                      <div>
                        <span className="text-xs text-slate-400">ยอดชำระสุทธิ</span>
                        <p className="text-3xl font-black text-emerald-400">{formatTHB(inv.totalAmount)}</p>
                      </div>

                      <button
                        onClick={() => setSelectedInvoiceToPay(inv)}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition active:scale-95"
                      >
                        <QrCode className="w-4 h-4" /> สแกนจ่าย PromptPay QR
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="font-bold text-slate-200 text-sm">ยอดชำระเป็นศูนย์! ท่านไม่มีบิลค้างชำระ</p>
                <p className="mt-1">ขอบคุณที่ชำระค่าบริการตรงเวลาเสมอครับ</p>
              </div>
            )}

            {/* Paid Invoices */}
            {paidInvoices.length > 0 && (
              <div className="space-y-3 pt-6 border-t border-slate-800/80">
                <h4 className="font-bold text-slate-200 text-sm">ประวัติการชำระเงินที่เสร็จสมบูรณ์</h4>
                <div className="space-y-2">
                  {paidInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-100">{inv.month}</p>
                        <span className="text-slate-400 text-[11px]">
                          ชำระเมื่อ {inv.paidDate} • ใบเสร็จ: {inv.receiptNo}
                        </span>
                      </div>
                      <span className="font-black text-emerald-400 text-sm">{formatTHB(inv.totalAmount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MAINTENANCE */}
        {activeTab === 'maintenance' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" /> ส่งใบแจ้งซ่อมใหม่
              </h3>
              <form onSubmit={handleMaintenanceSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">หมวดหมู่งานซ่อม</label>
                  <select
                    value={mCategory}
                    onChange={(e) => setMCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="แอร์ / ระบบปรับอากาศ">แอร์ / ระบบปรับอากาศ</option>
                    <option value="ประปา / สุขภัณฑ์">ประปา / สุขภัณฑ์</option>
                    <option value="ไฟฟ้า / หลอดไฟ">ไฟฟ้า / หลอดไฟ</option>
                    <option value="เฟอร์นิเจอร์ / ประตู">เฟอร์นิเจอร์ / ประตู</option>
                    <option value="อื่นๆ">อื่นๆ</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">หัวข้อปัญหา *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ก๊อกน้ำอ่างล้างหน้ารั่ว"
                    value={mTitle}
                    onChange={(e) => setMTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">รายละเอียด</label>
                  <textarea
                    rows={3}
                    placeholder="ระบุอาการเพื่อให้ช่างเตรียมอุปกรณ์..."
                    value={mDesc}
                    onChange={(e) => setMDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> ส่งแจ้งซ่อม
                </button>
              </form>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-bold text-slate-100 text-base">รายการงานซ่อมของห้อง {room.number}</h3>
              {maintenanceList.length > 0 ? (
                <div className="space-y-3">
                  {maintenanceList.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-100 text-sm">{ticket.title}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold text-[10px]">
                          {ticket.status === 'completed' ? 'เสร็จสิ้น' : 'กำลังดำเนินการ'}
                        </span>
                      </div>
                      <p className="text-slate-300">{ticket.description}</p>
                      {ticket.notes && (
                        <p className="text-indigo-400 bg-indigo-950/40 p-2 rounded-lg">
                          ความคืบหน้า: {ticket.notes}
                        </p>
                      )}
                      <span className="text-[10px] text-slate-500 block">แจ้งเมื่อ: {ticket.reportedDate}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p className="font-bold text-slate-200 text-sm">ไม่มีงานซ่อมค้าง</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ANNOUNCEMENTS */}
        {activeTab === 'announcements' && (
          <div className="space-y-4">
            {hotel.announcements?.map((ann) => (
              <div
                key={ann.id}
                className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 text-[10px] font-semibold">
                    {ann.category}
                  </span>
                  <span className="text-slate-500">{ann.date}</span>
                </div>
                <h4 className="font-bold text-white text-base">{ann.title}</h4>
                <p className="text-slate-300 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* PromptPay Pay Modal */}
      {selectedInvoiceToPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center space-y-4">
            <h3 className="font-bold text-slate-100 text-base">ชำระเงินค่าเช่า / ค่าน้ำ-ไฟ</h3>
            <p className="text-xs text-slate-400">ห้อง {room.number} • {selectedInvoiceToPay.month}</p>

            <div className="p-4 rounded-2xl bg-white text-slate-900 flex flex-col items-center space-y-2 border-2 border-blue-900">
              <div className="w-full flex justify-between text-[10px] font-bold text-blue-950 border-b pb-1">
                <span>THAI QR PAYMENT</span>
                <span>PromptPay</span>
              </div>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=PROMPTPAY-${selectedInvoiceToPay.id}-${selectedInvoiceToPay.totalAmount}`}
                alt="PromptPay QR"
                className="w-44 h-44"
              />
              <span className="text-lg font-black text-indigo-900">
                {formatTHB(selectedInvoiceToPay.totalAmount)}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedInvoiceToPay(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleSimulatePayment(selectedInvoiceToPay)}
                disabled={isPaying}
                className="w-1/2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20"
              >
                {isPaying ? 'กำลังยืนยัน...' : 'จำลองชำระเงินสำเร็จ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
