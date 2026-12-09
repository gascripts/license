import React, { useState } from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import {
  Building2,
  TrendingUp,
  CreditCard,
  Zap,
  Droplets,
  Wrench,
  CheckCircle2,
  Clock,
  Printer,
  FileText,
  Users,
  Search,
  ExternalLink,
  LogOut,
  Sliders,
  Image as ImageIcon,
  Key,
  ShieldCheck,
  Plus,
  Edit3,
  Trash2,
  LogIn,
} from 'lucide-react';
import { playSound } from '../../utils/audio';

export const HotelAdminPMS = () => {
  const {
    hotels,
    auth,
    logout,
    navigate,
    updateHotelProfile,
    updateRoomStatus,
    checkInGuest,
    checkOutGuest,
    recordMeter,
    generateInvoices,
    markInvoicePaid,
    updateMaintenance,
  } = useHotelPlatform();

  // Find logged in hotel
  const hotel = hotels.find((h) => h.id === auth.loggedInHotelId) || hotels[0];

  const [activeTab, setActiveTab] = useState('floorplan'); // floorplan, billing, meters, maintenance, branding
  const [selectedRoomModal, setSelectedRoomModal] = useState(null);

  // Profile Branding Form
  const [editName, setEditName] = useState(hotel.name);
  const [editTagline, setEditTagline] = useState(hotel.tagline);
  const [editCoverImage, setEditCoverImage] = useState(hotel.coverImage);
  const [editPhone, setEditPhone] = useState(hotel.phone);
  const [editAddress, setEditAddress] = useState(hotel.address);

  // Meter batch modal
  const [isMeterBatchOpen, setIsMeterBatchOpen] = useState(false);
  const [meterBatchInputs, setMeterBatchInputs] = useState({});

  // Check-in modal state
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  const rooms = hotel.rooms || [];
  const invoices = hotel.invoices || [];
  const maintenanceList = hotel.maintenanceList || [];

  const totalRooms = rooms.length;
  const occupiedCount = rooms.filter((r) => r.status === 'occupied').length;
  const availableCount = rooms.filter((r) => r.status === 'available').length;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedCount / totalRooms) * 100) : 0;

  const totalRevenue = invoices
    .filter((i) => i.status === 'paid')
    .reduce((acc, i) => acc + i.totalAmount, 0);

  const pendingRevenue = invoices
    .filter((i) => i.status === 'pending')
    .reduce((acc, i) => acc + i.totalAmount, 0);

  const formatTHB = (amount) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(
      amount || 0
    );

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateHotelProfile(hotel.id, {
      name: editName,
      tagline: editTagline,
      coverImage: editCoverImage,
      phone: editPhone,
      address: editAddress,
    });
  };

  const handleOpenBatchMeters = () => {
    playSound('tap');
    const initialInputs = {};
    rooms.forEach((r) => {
      initialInputs[r.id] = { water: r.waterMeterCurr || 0, elec: r.elecMeterCurr || 0 };
    });
    setMeterBatchInputs(initialInputs);
    setIsMeterBatchOpen(true);
  };

  const handleSaveBatchMeters = (e) => {
    e.preventDefault();
    Object.entries(meterBatchInputs).forEach(([roomId, val]) => {
      recordMeter(hotel.id, roomId, val.water, val.elec);
    });
    setIsMeterBatchOpen(false);
  };

  const handleCheckInSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    checkInGuest(hotel.id, selectedRoomModal.id, { name: guestName, phone: guestPhone });
    setSelectedRoomModal(null);
    setGuestName('');
    setGuestPhone('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white pb-20">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-2xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg text-white">{hotel.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {hotel.licenseKey}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">ระบบบริหารหลังบ้าน Property Management System (PMS)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/=${hotel.slug}`)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-slate-800 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <span>เปิดหน้าเว็บจริง (/={hotel.slug})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-900/50 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>อัตราการเข้าพัก (Occupancy)</span>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{occupancyRate}%</span>
              <span className="text-xs text-slate-400">({occupiedCount}/{totalRooms} ห้อง)</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full" style={{ width: `${occupancyRate}%` }} />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>รายรับสะสมรอบนี้</span>
              <CreditCard className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-3xl font-black text-emerald-400">{formatTHB(totalRevenue)}</span>
            <p className="text-[11px] text-slate-500">รับชำระผ่าน PromptPay QR</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>ยอดบิลรอชำระ</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-3xl font-black text-amber-400">{formatTHB(pendingRevenue)}</span>
            <p className="text-[11px] text-slate-500">
              {invoices.filter((i) => i.status === 'pending').length} รายการรอบิล
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>งานแจ้งซ่อมที่รอคิว</span>
              <Wrench className="w-4 h-4 text-rose-400" />
            </div>
            <span className="text-3xl font-black text-rose-400">
              {maintenanceList.filter((m) => m.status !== 'completed').length}
            </span>
            <p className="text-[11px] text-slate-500">ติดตามช่าง Real-time</p>
          </div>
        </div>

        {/* Action Ribbon & Navigation Tabs */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                playSound('tap');
                setActiveTab('floorplan');
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'floorplan'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4" /> ผังห้องพักสด (Live Floor Canvas)
            </button>
            <button
              onClick={() => {
                playSound('tap');
                setActiveTab('billing');
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'billing'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" /> บิล & ใบเสร็จ ({invoices.length})
            </button>
            <button
              onClick={() => {
                playSound('tap');
                setActiveTab('meters');
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'meters'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="w-4 h-4" /> มิเตอร์น้ำ-ไฟ
            </button>
            <button
              onClick={() => {
                playSound('tap');
                setActiveTab('maintenance');
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'maintenance'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wrench className="w-4 h-4" /> งานแจ้งซ่อม ({maintenanceList.length})
            </button>
            <button
              onClick={() => {
                playSound('tap');
                setActiveTab('branding');
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'branding'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon className="w-4 h-4" /> แก้ไขข้อมูลหน้าเว็บโรงแรม
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => generateInvoices(hotel.id)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md transition active:scale-95"
            >
              ⚡ 1-Click ออกบิลประจำเดือน
            </button>
            <button
              onClick={handleOpenBatchMeters}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition"
            >
              จดมิเตอร์รอบใหม่
            </button>
          </div>
        </div>

        {/* TAB 1: LIVE INTERACTIVE FLOOR CANVAS */}
        {activeTab === 'floorplan' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-white text-base">ผังห้องพัก Real-time ของ {hotel.name}</h3>
                <p className="text-xs text-slate-400">
                  คลิกที่ห้องเพื่อดูข้อมูลผู้พัก สัญญา เช็คอิน/เช็คเอาท์ จดมิเตอร์น้ำไฟ หรือสลับสถานะห้อง
                </p>
              </div>

              {/* Status Legend */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" /> ว่าง ({availableCount})
                </span>
                <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-blue-400">
                  <span className="w-2 h-2 rounded-full bg-blue-400" /> พักอยู่ ({occupiedCount})
                </span>
                <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> จองแล้ว
                </span>
                <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-purple-400">
                  <span className="w-2 h-2 rounded-full bg-purple-400" /> รอแม่บ้าน
                </span>
                <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-rose-400">
                  <span className="w-2 h-2 rounded-full bg-rose-400" /> ปิดซ่อม
                </span>
              </div>
            </div>

            {/* Room Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {rooms.map((room) => {
                const isWide = (room.w || 1) > 1;

                return (
                  <div
                    key={room.id}
                    onClick={() => {
                      playSound('pop');
                      setSelectedRoomModal(room);
                    }}
                    className={`rounded-2xl p-4 border transition-all duration-200 cursor-pointer overflow-hidden ${
                      isWide ? 'col-span-2' : 'col-span-1'
                    } ${
                      room.status === 'available'
                        ? 'bg-slate-900/90 border-emerald-500/30 hover:border-emerald-400'
                        : room.status === 'occupied'
                        ? 'bg-slate-900/90 border-blue-500/30 hover:border-blue-400'
                        : room.status === 'reserved'
                        ? 'bg-slate-900/90 border-amber-500/30 hover:border-amber-400'
                        : room.status === 'housekeeping'
                        ? 'bg-slate-900/90 border-purple-500/30 hover:border-purple-400'
                        : 'bg-slate-900/90 border-rose-500/30 hover:border-rose-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-black text-white">{room.number}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {room.type}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          room.status === 'available'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : room.status === 'occupied'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {room.status === 'available'
                          ? 'ว่าง'
                          : room.status === 'occupied'
                          ? 'พักอยู่'
                          : room.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 truncate mb-3">{room.name}</p>

                    <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 text-xs space-y-1 mb-3">
                      <div className="flex justify-between text-slate-400">
                        <span>ผู้พัก:</span>
                        <strong className="text-slate-200 truncate max-w-[120px]">
                          {room.tenant ? room.tenant.name : 'ไม่มีผู้พัก'}
                        </strong>
                      </div>
                      {room.tenant && (
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>เบอร์โทร:</span>
                          <span className="font-mono text-slate-300">{room.tenant.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                      <div className="bg-blue-950/20 p-1.5 rounded border border-blue-900/30">
                        น้ำ: <strong className="text-blue-300 font-mono">{room.waterMeterCurr || 0}</strong>
                      </div>
                      <div className="bg-amber-950/20 p-1.5 rounded border border-amber-900/30">
                        ไฟ: <strong className="text-amber-300 font-mono">{room.elecMeterCurr || 0}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: BILLING & INVOICES */}
        {activeTab === 'billing' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-white text-base">รายการบิล ใบแจ้งหนี้ และใบเสร็จรับเงินทั้งหมด</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">เลขที่บิล</th>
                    <th className="py-3 px-4">ห้องพัก</th>
                    <th className="py-3 px-4">ผู้เช่า</th>
                    <th className="py-3 px-4">รอบบิล</th>
                    <th className="py-3 px-4 text-right">ค่าห้อง</th>
                    <th className="py-3 px-4 text-right">ค่าน้ำ</th>
                    <th className="py-3 px-4 text-right">ค่าไฟ</th>
                    <th className="py-3 px-4 text-right">ยอดรวม</th>
                    <th className="py-3 px-4 text-center">สถานะ</th>
                    <th className="py-3 px-4 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-bold text-slate-400">{inv.id}</td>
                      <td className="py-3 px-4 font-bold text-white">ห้อง {inv.roomNumber}</td>
                      <td className="py-3 px-4">{inv.tenantName}</td>
                      <td className="py-3 px-4 text-slate-400">{inv.month}</td>
                      <td className="py-3 px-4 text-right">{formatTHB(inv.rentAmount)}</td>
                      <td className="py-3 px-4 text-right text-blue-400">{formatTHB(inv.waterTotal)}</td>
                      <td className="py-3 px-4 text-right text-amber-400">{formatTHB(inv.elecTotal)}</td>
                      <td className="py-3 px-4 text-right font-black text-white">{formatTHB(inv.totalAmount)}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.status === 'paid'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {inv.status === 'paid' ? 'ชำระแล้ว' : 'รอชำระ'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {inv.status === 'pending' && (
                          <button
                            onClick={() => markInvoicePaid(hotel.id, inv.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 font-semibold"
                          >
                            บันทึกรับเงิน
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: METERS */}
        {activeTab === 'meters' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-white text-base">ระบบมิเตอร์น้ำ-ไฟ รอบปัจจุบัน</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rooms.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white text-sm">ห้อง {r.number}</span>
                    <span className="text-slate-400">{r.tenant ? r.tenant.name : 'ห้องว่าง'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-900 p-2 rounded-xl border border-blue-900/30">
                      <span className="text-blue-400 block font-semibold">น้ำประปา</span>
                      <span className="text-sm font-bold text-slate-100 font-mono">{r.waterMeterCurr || 0}</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-xl border border-amber-900/30">
                      <span className="text-amber-400 block font-semibold">ไฟฟ้า</span>
                      <span className="text-sm font-bold text-slate-100 font-mono">{r.elecMeterCurr || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: MAINTENANCE */}
        {activeTab === 'maintenance' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-white text-base">รายการแจ้งซ่อมของที่พัก ({hotel.name})</h3>
            <div className="space-y-3">
              {maintenanceList.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">ห้อง {ticket.roomNumber}</span>
                      <span className="text-slate-500 font-mono">{ticket.id}</span>
                      <span className="text-slate-400">• {ticket.category}</span>
                    </div>
                    <h4 className="font-bold text-slate-200">{ticket.title}</h4>
                    <p className="text-slate-400">{ticket.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateMaintenance(hotel.id, ticket.id, 'in_progress', 'ทีมช่างเข้าตรวจสอบแล้ว')}
                      className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 font-semibold"
                    >
                      กำลังซ่อม
                    </button>
                    <button
                      onClick={() => updateMaintenance(hotel.id, ticket.id, 'completed', 'ซ่อมแซมเสร็จสิ้น')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 font-semibold"
                    >
                      เสร็จสิ้น
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: HOTEL BRANDING & PROFILE EDITOR */}
        {activeTab === 'branding' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <div>
              <h3 className="font-bold text-white text-lg">จัดการข้อมูลหน้าเว็บโรงแรมของท่าน</h3>
              <p className="text-xs text-slate-400">
                แก้ไขชื่อที่พัก คำโปรย ที่อยู่ รูปภาพหน้าปก ซึ่งจะแสดงผลอัตโนมัติที่ URL:{' '}
                <strong className="text-indigo-400">hotelth.web.app/={hotel.slug}</strong>
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-medium">ชื่อโรงแรม / ที่พัก *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">สโลแกน / คำอธิบายจุดเด่นที่พัก *</label>
                <textarea
                  rows={2}
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">URL รูปภาพหน้าปกที่พัก (Cover Banner Image)</label>
                <input
                  type="url"
                  value={editCoverImage}
                  onChange={(e) => setEditCoverImage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">เบอร์โทรศัพท์ติดต่อ</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">ที่ตั้ง / ที่อยู่</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition active:scale-95"
                >
                  บันทึกข้อมูลหน้าเว็บที่พัก
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Room Quick Action Modal */}
      {selectedRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">จัดการห้อง {selectedRoomModal.number}</h3>
                <p className="text-xs text-slate-400">{selectedRoomModal.name} • สถานะ: {selectedRoomModal.status}</p>
              </div>
              <button onClick={() => setSelectedRoomModal(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Fast Status Selector */}
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-semibold">เปลี่ยนสถานะห้องด่วน:</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {['available', 'occupied', 'reserved', 'housekeeping', 'maintenance'].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      updateRoomStatus(hotel.id, selectedRoomModal.id, s);
                      setSelectedRoomModal(null);
                    }}
                    className={`py-2 rounded-xl font-semibold capitalize border ${
                      selectedRoomModal.status === s
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Check in / Check out */}
            {selectedRoomModal.tenant ? (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <span className="text-slate-400 block font-medium">ผู้พักอาศัยปัจจุบัน:</span>
                <p className="text-white font-bold">{selectedRoomModal.tenant.name}</p>
                <p className="text-slate-400 font-mono">โทร: {selectedRoomModal.tenant.phone}</p>
                <button
                  onClick={() => {
                    checkOutGuest(hotel.id, selectedRoomModal.id);
                    setSelectedRoomModal(null);
                  }}
                  className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                >
                  เช็คเอาท์ (Check-out)
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckInSubmit} className="space-y-3 pt-2 text-xs">
                <span className="text-slate-300 font-semibold block">เช็คอินผู้เข้าพักใหม่:</span>
                <input
                  type="text"
                  required
                  placeholder="ชื่อ-นามสกุล ผู้พัก"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                />
                <input
                  type="tel"
                  placeholder="เบอร์โทรศัพท์"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 font-mono"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  ยืนยันเช็คอิน
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Batch Meter Modal */}
      {isMeterBatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">กรอกมิเตอร์น้ำ-ไฟ รอบบิลใหม่ ({hotel.name})</h3>
              <button onClick={() => setIsMeterBatchOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveBatchMeters} className="space-y-3 text-xs">
              {rooms.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="font-bold text-white w-24">ห้อง {r.number}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-blue-400">น้ำ:</span>
                    <input
                      type="number"
                      value={meterBatchInputs[r.id]?.water ?? 0}
                      onChange={(e) =>
                        setMeterBatchInputs((prev) => ({
                          ...prev,
                          [r.id]: { ...prev[r.id], water: Number(e.target.value) },
                        }))
                      }
                      className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-amber-400">ไฟ:</span>
                    <input
                      type="number"
                      value={meterBatchInputs[r.id]?.elec ?? 0}
                      onChange={(e) =>
                        setMeterBatchInputs((prev) => ({
                          ...prev,
                          [r.id]: { ...prev[r.id], elec: Number(e.target.value) },
                        }))
                      }
                      className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white font-mono"
                    />
                  </div>
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsMeterBatchOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                >
                  บันทึกมิเตอร์ทุกห้อง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
