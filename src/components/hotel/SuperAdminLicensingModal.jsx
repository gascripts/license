import React, { useState } from 'react';
import { useHotelPlatform } from '../../context/HotelPlatformContext';
import { X, Key, Plus, ShieldCheck, Building2, CheckCircle2, Copy, ExternalLink, Calendar } from 'lucide-react';
import { playSound } from '../../utils/audio';

export const SuperAdminLicensingModal = () => {
  const { isSuperAdminModalOpen, setIsSuperAdminModalOpen, createHotelWithLicense, hotels, navigate } = useHotelPlatform();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [maxRooms, setMaxRooms] = useState('25');
  const [plan, setPlan] = useState('Pro');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [createdHotelResult, setCreatedHotelResult] = useState(null);

  if (!isSuperAdminModalOpen) return null;

  const handleNameChange = (val) => {
    setName(val);
    if (!slug || slug === name.toLowerCase().replace(/[^a-z0-9]/g, '-')) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      setSlug(autoSlug || 'hotel-resort');
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;

    const newHotel = createHotelWithLicense({
      name,
      slug,
      maxRooms: Number(maxRooms),
      plan,
      phone,
      address,
      expiryDate: '2028-12-31',
    });

    setCreatedHotelResult(newHotel);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    playSound('pop');
    alert(`คัดลอก: ${text}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">ศูนย์จัดการ License Key & ออกระบบที่พักใหม่</h3>
              <p className="text-xs text-slate-400">Master Licensing Engine สำหรับ hotelth.web.app</p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsSuperAdminModalOpen(false);
              setCreatedHotelResult(null);
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {createdHotelResult ? (
            /* Result Screen */
            <div className="bg-emerald-950/20 border border-emerald-500/40 p-6 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">สร้างระบบและออก License Key สำเร็จ!</h4>
                <p className="text-slate-300 text-xs mt-1">
                  ระบบได้สร้างหน้าเว็บโรงแรมและพอร์ทัลผู้เข้าพักให้เรียบร้อยแล้ว
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-left space-y-2 font-mono">
                <div>
                  <span className="text-slate-500 text-[10px]">ชื่อที่พัก:</span>
                  <p className="text-sm font-bold text-white">{createdHotelResult.name}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px]">License Key:</span>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-amber-400">{createdHotelResult.licenseKey}</span>
                    <button
                      onClick={() => handleCopy(createdHotelResult.licenseKey)}
                      className="text-xs text-indigo-400 hover:underline"
                    >
                      คัดลอก Key
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px]">URL หน้าเว็บและระบบจอง:</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-indigo-300 font-bold">
                      hotelth.web.app/={createdHotelResult.slug}
                    </span>
                    <button
                      onClick={() => {
                        setIsSuperAdminModalOpen(false);
                        navigate(`/=${createdHotelResult.slug}`);
                      }}
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      เปิดชมหน้าเว็บ <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setCreatedHotelResult(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                สร้างที่พักเพิ่มอีก
              </button>
            </div>
          ) : (
            /* Creation Form */
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">ชื่อโรงแรม / ที่พัก / หอพัก *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น The Emerald Bay Resort"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">
                    URL Slug สำหรับเปิดหน้าเว็บ *
                  </label>
                  <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-300">
                    <span className="text-slate-500 font-mono mr-1">/=&nbsp;</span>
                    <input
                      type="text"
                      required
                      placeholder="emerald-bay"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                      className="bg-transparent w-full font-mono text-xs text-indigo-300 focus:outline-none"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    ตัวอย่าง URL: hotelth.web.app/={slug || 'slug'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">แพ็กเกจ (Plan)</label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Standard">Standard (สูงสุด 15 ห้อง)</option>
                    <option value="Pro">Pro (สูงสุด 40 ห้อง)</option>
                    <option value="Enterprise">Enterprise (ไม่จำกัดห้อง)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">โควต้าห้องพัก</label>
                  <input
                    type="number"
                    value={maxRooms}
                    onChange={(e) => setMaxRooms(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">เบอร์โทรศัพท์ที่พัก</label>
                  <input
                    type="tel"
                    placeholder="08X-XXX-XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">ที่ตั้ง / ที่อยู่โรงแรม</label>
                <input
                  type="text"
                  placeholder="เช่น ชายหาดบางแสน จ.ชลบุรี"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSuperAdminModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold shadow-lg shadow-amber-500/20 transition active:scale-95 flex items-center gap-1.5"
                >
                  <Key className="w-4 h-4" /> ออก License Key & สร้างหน้าเว็บทันที
                </button>
              </div>
            </form>
          )}

          {/* Table of Issued Licenses */}
          <div className="pt-6 border-t border-slate-800 space-y-3">
            <h4 className="font-bold text-slate-200 text-sm">รายการ License Key ในระบบทั้งหมด ({hotels.length} ที่พัก)</h4>
            <div className="space-y-2">
              {hotels.map((h) => (
                <div
                  key={h.id}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs">{h.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300">
                        /={h.slug}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-amber-400 block mt-0.5">
                      Key: {h.licenseKey} (หมดอายุ {h.expiryDate})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(h.licenseKey)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300"
                    >
                      คัดลอก Key
                    </button>
                    <button
                      onClick={() => {
                        setIsSuperAdminModalOpen(false);
                        navigate(`/=${h.slug}`);
                      }}
                      className="px-2.5 py-1 rounded bg-indigo-600/30 text-indigo-300 text-[11px] hover:bg-indigo-600/50"
                    >
                      ดูหน้าเว็บ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
