import React from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import {
  Building2,
  Sparkles,
  ShieldCheck,
  Zap,
  Globe,
  Smartphone,
  Key,
  Users,
  ArrowRight,
  CheckCircle2,
  Star,
  ExternalLink,
  Layers,
  FileText,
  Clock,
  Compass,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { playSound } from '../../utils/audio';

export const PlatformLandingPage = () => {
  const { hotels, navigate, setIsAuthModalOpen, setIsSuperAdminModalOpen } = useHotelPlatform();

  // Platform statistics
  const totalHotels = hotels.length;
  const totalRooms = hotels.reduce((sum, h) => sum + (h.rooms?.length || 0), 0);
  const totalAvailableRooms = hotels.reduce(
    (sum, h) => sum + (h.rooms?.filter((r) => r.status === 'available').length || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top SaaS Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-2xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-white">HOTELTH</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Hospitality OS
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                แพลตฟอร์มบริหารจัดการโรงแรม หอพัก & Living Cloud
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                playSound('tap');
                setIsSuperAdminModalOpen(true);
              }}
              className="hidden md:flex px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 transition items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>สร้าง License Key</span>
            </button>

            <button
              onClick={() => {
                playSound('pop');
                setIsAuthModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition active:scale-95 flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>เข้าสู่ระบบหลังบ้าน (Login)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Glow ambient background */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/15 to-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>ระบบศูนย์รวมหลายที่พัก หลายโรงแรม จัดการด้วย License Key เดียว</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            ระบบบริหารโรงแรม & หอพักอัจฉริยะ{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-teal-300 bg-clip-text text-transparent">
              hotelth.web.app
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
            สร้างหน้าเว็บโรงแรมอัตโนมัติทันทีที่ได้ License Key รองรับทั้งหน้าจองสาธารณะ <strong>hotelth.web.app/=ชื่อที่พัก</strong> และพอร์ทัลส่วนตัวของผู้เข้าพัก <strong>hotelth.web.app/=ชื่อที่พัก/เลขห้อง</strong> พร้อมระบบผังห้อง Real-time และมิเตอร์น้ำไฟอัจฉริยะ
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <button
              onClick={() => {
                const el = document.getElementById('hotel-network');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition active:scale-95 flex items-center gap-2"
            >
              <span>ชมโรงแรมและที่พักในเครือ</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                playSound('tap');
                setIsSuperAdminModalOpen(true);
              }}
              className="px-6 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-bold text-sm border border-slate-700/80 transition active:scale-95 flex items-center gap-2"
            >
              <Key className="w-4 h-4 text-amber-400" />
              <span>สร้าง License Key ที่พักใหม่</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto pt-8 border-t border-slate-800/80">
            <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-2xl font-black text-white">{totalHotels}</span>
              <p className="text-[11px] text-slate-400">ที่พักในระบบ</p>
            </div>
            <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-2xl font-black text-indigo-400">{totalRooms}</span>
              <p className="text-[11px] text-slate-400">ห้องพักทั้งหมด</p>
            </div>
            <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-2xl font-black text-emerald-400">{totalAvailableRooms}</span>
              <p className="text-[11px] text-slate-400">ห้องว่างพร้อมจอง</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            INNOVATIVE ARCHITECTURE
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            ความสามารถระดับ World-Class ที่ยังไม่เคยมีระบบใดทำมาก่อน
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            ออกแบบโครงสร้างแบบ Multi-Tenant Dynamic URL ด้วยระบบความปลอดภัยแบบ License Key
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-indigo-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white text-base">URL โรงแรมอัตโนมัติ</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              เมื่อเปิดใช้งาน License Key ระบบจะ Generate หน้าเว็บ <code className="text-indigo-300 font-mono">hotelth.web.app/=ชื่อที่พัก</code> ทันที ให้เจ้าของนำไปให้ลูกค้าเข้าชมและจองห้องพักได้เลย
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-indigo-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white text-base">URL เฉพาะห้องของผู้เข้าพัก</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              ลิงก์ <code className="text-emerald-300 font-mono">hotelth.web.app/=ชื่อที่พัก/เลขห้อง</code> ได้รับหลังเช็คอิน สำหรับดูบิลค่าน้ำค่าไฟ สแกน PromptPay QR จ่ายเงิน และแจ้งซ่อม
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-indigo-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white text-base">ผังห้องสด Interactive Canvas</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              จัดผังห้อง ลากปรับพิกัด X/Y แสดงสถานะสด 5 สี (ว่าง, พักอยู่, จองแล้ว, รอแม่บ้าน, ปิดซ่อม) ครอบคลุมทั้งตึกสูงและพูลวิลล่าแนวราบ
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-indigo-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white text-base">ระบบมิเตอร์น้ำไฟ & ออกบิล 1-Click</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              บันทึกเลขมิเตอร์ คำนวณเงิน ตรวจจับความผิดปกติ และออกบิลค่าเช่าประจำเดือนพร้อมกันทุกห้องในคลิกเดียว พิมพ์ใบเสร็จ A4/PDF ได้ทันที
            </p>
          </div>
        </div>
      </section>

      {/* Directory of Hotels & Resorts Section */}
      <section id="hotel-network" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              LIVE HOTEL DIRECTORY
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              โรงแรมและที่พักที่เปิดให้บริการในระบบ (Live Hotels)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              คลิกเพื่อเข้าชมหน้าเว็บจริงของที่พัก หรือทดสอบระบบจองห้องพักออนไลน์
            </p>
          </div>

          <button
            onClick={() => {
              playSound('tap');
              setIsSuperAdminModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-indigo-500/30 text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Key className="w-4 h-4" />
            <span>+ เพิ่มโรงแรมใหม่ด้วย License Key</span>
          </button>
        </div>

        {/* Hotels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.map((hotel) => {
            const roomList = hotel.rooms || [];
            const availableCount = roomList.filter((r) => r.status === 'available').length;
            const occupiedCount = roomList.filter((r) => r.status === 'occupied').length;

            return (
              <div
                key={hotel.id}
                className="group bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col"
              >
                {/* Hotel Cover Image */}
                <div className="relative h-52 w-full overflow-hidden bg-slate-950">
                  <img
                    src={hotel.coverImage}
                    alt={hotel.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
                    <span className="px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white font-mono text-xs font-bold border border-slate-700/60">
                      /={hotel.slug}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 backdrop-blur-md text-xs font-bold border border-emerald-500/40 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> ว่าง {availableCount} ห้อง
                    </span>
                  </div>

                  {/* Bottom Image Info */}
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" /> {hotel.rating} ({hotel.reviewCount} รีวิว)
                    </span>
                    <span className="bg-black/60 px-2.5 py-0.5 rounded-lg backdrop-blur-sm text-[11px] text-slate-300">
                      แพ็กเกจ {hotel.plan}
                    </span>
                  </div>
                </div>

                {/* Hotel Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-100 text-base group-hover:text-indigo-400 transition leading-snug">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{hotel.tagline}</p>
                    <p className="text-[11px] text-slate-500 mt-2 truncate">📍 {hotel.address}</p>

                    {/* Room Stats Bar */}
                    <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 block">จำนวนห้องทั้งหมด</span>
                        <strong className="text-slate-200">{roomList.length} ห้อง</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">สถานะปัจจุบัน</span>
                        <strong className="text-blue-400">พักอยู่ {occupiedCount} ห้อง</strong>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                    <button
                      onClick={() => navigate(`/=${hotel.slug}`)}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30 transition active:scale-95"
                    >
                      <span>เปิดหน้าเว็บและระบบจอง (/={hotel.slug})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {/* Quick Link to Tenant Portal Example */}
                    {roomList.length > 0 && (
                      <button
                        onClick={() => navigate(`/=${hotel.slug}/${roomList[0].number}`)}
                        className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                        <span>ตัวอย่าง URL ผู้เข้าพักห้อง {roomList[0].number}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-12 px-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-slate-300">HOTELTH.WEB.APP</span>
            <span>— แพลตฟอร์มบริหารจัดการโรงแรมและที่พักแบบ Multi-Tenant ครบวงจร</span>
          </div>
          <p className="text-[11px] text-slate-500">
            ระบบรองรับ Firebase Multi-Site Hosting & Supabase Master Licensing
          </p>
        </div>
      </footer>
    </div>
  );
};
