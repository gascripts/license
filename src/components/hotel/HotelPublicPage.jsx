import React, { useState } from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import {
  Building2,
  Calendar,
  Users,
  Search,
  Sparkles,
  Bed,
  Check,
  Star,
  MapPin,
  Phone,
  ArrowRight,
  ShieldCheck,
  QrCode,
  X,
  Smartphone,
  ChevronLeft,
  Key,
  Home,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSound } from '../../utils/audio';

export const HotelPublicPage = ({ slug }) => {
  const { hotels, navigate, bookRoom, setIsAuthModalOpen } = useHotelPlatform();

  // Find the hotel by slug
  const hotel = hotels.find((h) => h.slug.toLowerCase() === slug.toLowerCase()) || hotels[0];

  const [stayType, setStayType] = useState('daily');
  const [checkIn, setCheckIn] = useState('2026-11-28');
  const [checkOut, setCheckOut] = useState('2026-11-30');
  const [selectedRoomToBook, setSelectedRoomToBook] = useState(null);

  // Booking Form State
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isBookedSuccess, setIsBookedSuccess] = useState(false);

  const rooms = hotel.rooms || [];
  const availableRooms = rooms.filter((r) => r.status === 'available');
  const occupiedRooms = rooms.filter((r) => r.status === 'occupied');

  const handleOpenBooking = (room) => {
    playSound('pop');
    setSelectedRoomToBook(room);
  };

  const handleConfirmPaymentAndBook = (e) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;

    setIsVerifying(true);
    playSound('tap');

    setTimeout(() => {
      setIsVerifying(false);
      setIsBookedSuccess(true);
      playSound('success');
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
      });

      bookRoom(hotel.id, selectedRoomToBook.id, {
        guestName,
        guestPhone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
      });

      setTimeout(() => {
        setIsBookedSuccess(false);
        setSelectedRoomToBook(null);
        setGuestName('');
        setGuestPhone('');
      }, 2000);
    }, 1500);
  };

  const formatTHB = (amount) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(
      amount || 0
    );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Hotel Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-2xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
              title="กลับสู่หน้าหลัก hotelth.web.app"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg sm:text-xl text-white tracking-tight">{hotel.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  /={hotel.slug}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block truncate max-w-md">
                📍 {hotel.address} • โทร: {hotel.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                playSound('pop');
                setIsAuthModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">จัดการหลังบ้าน (PMS)</span>
              <span className="sm:hidden">หลังบ้าน</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Luxury Hotel Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl min-h-[380px] flex flex-col justify-end p-6 sm:p-10">
          <img
            src={hotel.coverImage}
            alt={hotel.name}
            className="absolute inset-0 w-full h-full object-cover filter brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="relative z-10 space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-slate-900/90 text-white font-mono text-xs font-bold border border-slate-700/80 backdrop-blur-md">
                hotelth.web.app/={hotel.slug}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold backdrop-blur-md flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                ว่าง {availableRooms.length} จาก {rooms.length} ห้อง
              </span>
              <span className="flex items-center gap-1 text-amber-400 text-xs font-bold px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> {hotel.rating}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {hotel.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed drop-shadow">
              {hotel.tagline}
            </p>

            {/* Amenities Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {hotel.amenities?.map((item, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md text-slate-200 text-xs border border-slate-700/60 flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Booking & Search Bar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-3">
            <button
              onClick={() => {
                playSound('tap');
                setStayType('daily');
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                stayType === 'daily'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🛌 เข้าพักรายวัน (Daily Hotel)
            </button>
            <button
              onClick={() => {
                playSound('tap');
                setStayType('monthly');
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                stayType === 'monthly'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🏢 เช่ารายเดือน (Monthly Living)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">วันที่ต้องการเข้าพัก</label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100">
                <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="bg-transparent w-full text-xs focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">
                {stayType === 'daily' ? 'วันที่เช็คเอาท์' : 'ระยะเวลาสัญญา'}
              </label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100">
                <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                {stayType === 'daily' ? (
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="bg-transparent w-full text-xs focus:outline-none"
                  />
                ) : (
                  <select className="bg-transparent w-full text-xs focus:outline-none">
                    <option value="12">สัญญาเช่า 1 ปี</option>
                    <option value="6">สัญญาเช่า 6 เดือน</option>
                  </select>
                )}
              </div>
            </div>

            <div className="flex items-end">
              <div className="w-full bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-center">
                <span className="text-xs text-slate-400">สถานะห้องพักขณะนี้:</span>
                <span className="font-bold text-emerald-400 ml-2">ว่าง {availableRooms.length} ห้อง</span>
              </div>
            </div>
          </div>
        </div>

        {/* Room Catalog Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">รายการห้องพักทั้งหมดของที่นี่</h2>
              <p className="text-xs text-slate-400">เลือกดูห้องพัก และกดจองห้องพักออนไลน์ได้ทันที</p>
            </div>
            <span className="text-xs text-slate-400">
              ทั้งหมด <strong className="text-indigo-400">{rooms.length}</strong> ห้อง
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => {
              const isAvail = room.status === 'available';

              return (
                <div
                  key={room.id}
                  className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden hover:border-indigo-500/40 transition-all flex flex-col justify-between"
                >
                  {/* Image */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                    <img
                      src={room.image}
                      alt={room.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
                      <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-white font-bold text-xs">
                        ห้อง {room.number}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${
                          isAvail
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        }`}
                      >
                        {isAvail ? 'ว่าง พร้อมจอง' : 'มีผู้เข้าพัก/จองแล้ว'}
                      </span>
                    </div>

                    <div className="absolute bottom-2 right-3 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white">
                      {room.sizeSqm} ตร.ม.
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-bold text-slate-100 text-base">{room.name}</h3>
                      <p className="text-xs text-indigo-400 font-semibold">{room.type}</p>

                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {room.amenities?.slice(0, 3).map((item, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 text-[10px]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Price & Action */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <div>
                        {stayType === 'daily' ? (
                          <div>
                            <span className="text-[10px] text-slate-400 block">ราคาต่อคืน</span>
                            <span className="text-base font-black text-indigo-400">
                              {formatTHB(room.rateDaily)}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="text-[10px] text-slate-400 block">ค่าเช่ารายเดือน</span>
                            <span className="text-base font-black text-emerald-400">
                              {formatTHB(room.rateMonthly)}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleOpenBooking(room)}
                        disabled={!isAvail}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition active:scale-95 shadow-md ${
                          isAvail
                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isAvail ? 'จองห้องนี้' : 'ไม่ว่าง'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tenant URL Quick Access Drawer */}
        <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-base">
                <Smartphone className="w-5 h-5" />
                <span>ลิงก์เฉพาะของผู้เข้าพักแต่ละห้อง (Resident URL Portal)</span>
              </div>
              <p className="text-xs text-slate-400">
                สำหรับผู้เข้าพักที่เช็คอินแล้ว สามารถเข้าพอร์ทัลส่วนตัวเพื่อดูบิล ค่าน้ำไฟ และสแกนจ่ายเงินได้ตามลิงก์ด้านล่าง
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {rooms.map((r) => (
              <button
                key={r.id}
                onClick={() => navigate(`/=${hotel.slug}/${r.number}`)}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/60 transition text-left space-y-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 text-xs group-hover:text-indigo-400">
                    ห้อง {r.number}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      r.status === 'occupied' ? 'bg-blue-400' : 'bg-slate-600'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-slate-500 block truncate">
                  {r.tenant ? r.tenant.name : 'ไม่มีผู้พัก'}
                </span>
                <span className="text-[9px] text-indigo-400 font-mono block">
                  /={hotel.slug}/{r.number}
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Booking Checkout Modal */}
      {selectedRoomToBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-100 text-base">จองห้องพักออนไลน์</h3>
                <p className="text-xs text-indigo-400">
                  ห้อง {selectedRoomToBook.number} - {hotel.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedRoomToBook(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmPaymentAndBook} className="p-6 space-y-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-slate-400 block">ยอดชำระล่วงหน้าเพื่อยืนยันการจอง</span>
                <p className="text-2xl font-black text-emerald-400">
                  {formatTHB(selectedRoomToBook.rateDaily * 2)}
                </p>
                <span className="text-[10px] text-slate-500">
                  เข้าพัก: {checkIn} ถึง {checkOut} (2 คืน)
                </span>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">ชื่อ-นามสกุล ผู้จอง *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น คุณกฤษฎา วัฒนกิจ"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">เบอร์โทรศัพท์ติดต่อ *</label>
                <input
                  type="tel"
                  required
                  placeholder="08X-XXX-XXXX"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Simulated PromptPay QR */}
              <div className="p-4 rounded-2xl bg-white text-slate-900 flex flex-col items-center space-y-2 border-2 border-blue-900">
                <div className="w-full flex justify-between items-center text-[10px] font-bold text-blue-950 border-b pb-1">
                  <span>THAI QR PAYMENT</span>
                  <span>PromptPay</span>
                </div>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=PROMPTPAY-${selectedRoomToBook.number}-${selectedRoomToBook.rateDaily * 2}`}
                  alt="PromptPay QR"
                  className="w-36 h-36"
                />
                <p className="text-[10px] text-slate-500">
                  ชื่อบัญชี: บจก. {hotel.name}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isVerifying || isBookedSuccess}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition active:scale-95 disabled:opacity-50"
                >
                  {isVerifying ? (
                    'กำลังตรวจสอบยอดเงิน PromptPay...'
                  ) : isBookedSuccess ? (
                    '✓ จองสำเร็จเรียบร้อย!'
                  ) : (
                    <>
                      <QrCode className="w-4 h-4" /> ยืนยันการจองผ่าน PromptPay
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
