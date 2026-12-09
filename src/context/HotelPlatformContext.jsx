import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_HOTELS } from '../data/hotelMultiStore';
import { playSound } from '../utils/audio';

const HotelPlatformContext = createContext(null);

const STORAGE_KEY = 'hotelth_platform_db_v3';

export const parseLocation = () => {
  if (typeof window === 'undefined') return { type: 'home' };

  const path = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);

  // If query parameter ?hotel=... is given
  if (searchParams.get('hotel')) {
    const slug = searchParams.get('hotel').replace(/^=/, '');
    const room = searchParams.get('room');
    if (room) {
      return { type: 'tenant', slug, roomNumber: room };
    }
    return { type: 'hotel', slug };
  }

  // Parse path: /=grand-palace or /=grand-palace/101
  if (path.startsWith('/=')) {
    const segments = path.substring(2).split('/').filter(Boolean);
    const slug = segments[0];
    const roomNumber = segments[1];
    if (roomNumber) {
      return { type: 'tenant', slug, roomNumber: decodeURIComponent(roomNumber) };
    }
    return { type: 'hotel', slug };
  }

  // Normal path: /hotel/grand-palace or /grand-palace
  if (path.startsWith('/hotel/')) {
    const segments = path.replace('/hotel/', '').split('/').filter(Boolean);
    const slug = segments[0];
    const roomNumber = segments[1];
    if (roomNumber) {
      return { type: 'tenant', slug, roomNumber: decodeURIComponent(roomNumber) };
    }
    return { type: 'hotel', slug };
  }

  return { type: 'home' };
};

export const HotelPlatformProvider = ({ children }) => {
  const [hotels, setHotels] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_HOTELS;
    } catch {
      return INITIAL_HOTELS;
    }
  });

  const [route, setRoute] = useState(() => parseLocation());

  // Auth State
  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_auth`);
      return saved ? JSON.parse(saved) : { isSuperAdmin: false, loggedInHotelId: null };
    } catch {
      return { isSuperAdmin: false, loggedInHotelId: null };
    }
  });

  // UI Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState(false);
  const [selectedReceiptInvoice, setSelectedReceiptInvoice] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type, id: Date.now() });
    playSound(type === 'success' ? 'success' : 'alert');
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      if (Array.isArray(hotels) && hotels.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(hotels));
      }
      localStorage.setItem(`${STORAGE_KEY}_auth`, JSON.stringify(auth));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [hotels, auth]);

  // Synchronize document.title based on route & hotel
  useEffect(() => {
    if (auth.loggedInHotelId) {
      const activeH = hotels.find((h) => h.id === auth.loggedInHotelId);
      document.title = `${activeH?.name || 'โรงแรม'} | ระบบหลังบ้าน PMS (hotelth.web.app)`;
    } else if (route.type === 'tenant') {
      const activeH = hotels.find((h) => h.slug.toLowerCase() === route.slug?.toLowerCase());
      document.title = `ห้อง ${route.roomNumber} | พอร์ทัลผู้เข้าพัก ${activeH?.name || ''}`;
    } else if (route.type === 'hotel') {
      const activeH = hotels.find((h) => h.slug.toLowerCase() === route.slug?.toLowerCase());
      document.title = `${activeH?.name || 'โรงแรม'} | จองห้องพักออนไลน์ (hotelth.web.app/=${route.slug})`;
    } else {
      document.title = 'HOTELTH | แพลตฟอร์มบริหารจัดการโรงแรม หอพัก & Living OS (hotelth.web.app)';
    }
  }, [route, auth, hotels]);

  // Listen to popstate (back/forward in browser)
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Custom Navigation function
  const navigate = (path) => {
    playSound('tap');
    window.history.pushState({}, '', path);
    setRoute(parseLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Login handler
  const login = (username, password, licenseKey) => {
    const u = username.trim().toLowerCase();
    const p = password.trim();
    const k = licenseKey.trim().toUpperCase();

    // Check Master Super Admin
    if ((u === 'superadmin' || u === 'admin') && (p === 'master123' || p === 'password123') && k === 'MASTER-HOTELTH-SUPERKEY') {
      const newAuth = { isSuperAdmin: true, loggedInHotelId: null };
      setAuth(newAuth);
      playSound('success');
      showToast('เข้าสู่ระบบ Master Super Admin สำเร็จ!', 'success');
      return { success: true, role: 'superadmin' };
    }

    // Check Hotel Owners
    const foundHotel = hotels.find(
      (h) =>
        h.licenseKey.toUpperCase() === k &&
        h.username.toLowerCase() === u &&
        h.password === p
    );

    if (foundHotel) {
      const newAuth = { isSuperAdmin: false, loggedInHotelId: foundHotel.id };
      setAuth(newAuth);
      playSound('success');
      showToast(`เข้าสู่ระบบหลังบ้านของ "${foundHotel.name}" สำเร็จ!`, 'success');
      return { success: true, role: 'owner', hotel: foundHotel };
    }

    playSound('alert');
    showToast('ข้อมูล Username, Password หรือ License Key ไม่ถูกต้อง', 'alert');
    return { success: false, error: 'Invalid credentials' };
  };

  const logout = () => {
    setAuth({ isSuperAdmin: false, loggedInHotelId: null });
    playSound('tap');
    showToast('ออกจากระบบเรียบร้อยแล้ว', 'success');
  };

  // Create Hotel (Super Admin Action)
  const createHotelWithLicense = (data) => {
    const newSlug = data.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');
    const newKey = `HOTEL-${newSlug.substring(0, 5).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}-KEY`;

    const newHotel = {
      id: `hotel-${Date.now()}`,
      slug: newSlug,
      name: data.name,
      tagline: data.tagline || 'ระบบบริหารที่พักอัจฉริยะ ยุคใหม่',
      licenseKey: newKey,
      username: data.username || newSlug,
      password: data.password || 'password123',
      plan: data.plan || 'Pro',
      maxRooms: Number(data.maxRooms) || 20,
      expiryDate: data.expiryDate || '2028-12-31',
      rating: 5.0,
      reviewCount: 1,
      phone: data.phone || '02-000-0000',
      address: data.address || 'ประเทศไทย',
      coverImage: data.coverImage || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      logoUrl: data.logoUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=200&q=80',
      amenities: ['แอร์ Inverter', 'Smart TV 55"', 'WiFi 1Gbps', 'ระบบรักษาความปลอดภัย 24 ชม.'],
      utilityRates: {
        waterRatePerUnit: 18,
        elecRatePerUnit: 8,
        commonFeeMonthly: 300,
      },
      zones: [
        { id: `zone-${Date.now()}`, name: 'อาคารหลัก (Main Wing)', type: 'building', floors: [1, 2] },
      ],
      rooms: [
        {
          id: `room-${Date.now()}-101`,
          number: '101',
          name: 'Deluxe Room Modern',
          type: 'Deluxe',
          zone: `zone-${Date.now()}`,
          floor: 1,
          sizeSqm: 32,
          rateDaily: 1200,
          rateMonthly: 6000,
          deposit: 12000,
          status: 'available',
          x: 0,
          y: 0,
          w: 1,
          h: 1,
          amenities: ['แอร์ Inverter', 'เตียง King Size', 'Smart TV', 'ตู้เย็น'],
          image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
          waterMeterPrev: 10,
          waterMeterCurr: 10,
          elecMeterPrev: 100,
          elecMeterCurr: 100,
          tenant: null,
        },
        {
          id: `room-${Date.now()}-102`,
          number: '102',
          name: 'Superior Room Comfort',
          type: 'Superior',
          zone: `zone-${Date.now()}`,
          floor: 1,
          sizeSqm: 28,
          rateDaily: 1000,
          rateMonthly: 5500,
          deposit: 11000,
          status: 'available',
          x: 1,
          y: 0,
          w: 1,
          h: 1,
          amenities: ['แอร์ Inverter', 'เตียง 5 ฟุต', 'โต๊ะทำงาน'],
          image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
          waterMeterPrev: 5,
          waterMeterCurr: 5,
          elecMeterPrev: 50,
          elecMeterCurr: 50,
          tenant: null,
        },
      ],
      invoices: [],
      maintenanceList: [],
      announcements: [
        {
          id: `ann-${Date.now()}`,
          title: `ยินดีต้อนรับสู่ ${data.name}`,
          date: new Date().toLocaleDateString('th-TH'),
          category: 'ข่าวสารทั่วไป',
          important: true,
          content: 'ระบบบริหารโรงแรม & Living OS เปิดให้บริการเต็มรูปแบบ พร้อมพอร์ทัลส่วนตัวสำหรับผู้เข้าพักทุกห้อง',
        },
      ],
    };

    setHotels((prev) => [newHotel, ...prev]);
    playSound('success');
    showToast(`ออก License Key สำเร็จ! สร้างหน้าเว็บ hotelth.web.app/=${newSlug} เรียบร้อย`, 'success');
    return newHotel;
  };

  // Update Hotel Profile & Branding
  const updateHotelProfile = (hotelId, updates) => {
    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, ...updates } : h))
    );
    playSound('success');
    showToast('บันทึกข้อมูลและรูปภาพที่พักเรียบร้อย หน้าเว็บอัปเดตสดทันที!', 'success');
  };

  // Hotel PMS Actions: Update Room Status
  const updateRoomStatus = (hotelId, roomId, newStatus) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => (r.id === roomId ? { ...r, status: newStatus } : r)),
        };
      })
    );
    playSound('pop');
    showToast('อัปเดตสถานะห้องพักเรียบร้อย', 'success');
  };

  // Check In Guest
  const checkInGuest = (hotelId, roomId, guestData) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => {
            if (r.id === roomId) {
              return {
                ...r,
                status: 'occupied',
                tenant: {
                  name: guestData.name,
                  phone: guestData.phone,
                  checkInDate: guestData.checkInDate || new Date().toISOString().split('T')[0],
                  leaseContract: guestData.leaseContract || 'รายวัน',
                  token: `LUM-${r.number}-SEC`,
                },
              };
            }
            return r;
          }),
        };
      })
    );
    playSound('success');
    showToast('เช็คอินผู้เข้าพักเรียบร้อยแล้ว!', 'success');
  };

  // Check Out Guest
  const checkOutGuest = (hotelId, roomId) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => {
            if (r.id === roomId) {
              return { ...r, status: 'housekeeping', tenant: null };
            }
            return r;
          }),
        };
      })
    );
    playSound('tap');
    showToast('เช็คเอาท์ห้องพักเรียบร้อย ส่งต่อสถานะ "รอทำความสะอาด"', 'success');
  };

  // Record Meter Reading
  const recordMeter = (hotelId, roomId, waterCurr, elecCurr) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => {
            if (r.id === roomId) {
              return {
                ...r,
                waterMeterPrev: r.waterMeterCurr,
                waterMeterCurr: Number(waterCurr),
                elecMeterPrev: r.elecMeterCurr,
                elecMeterCurr: Number(elecCurr),
              };
            }
            return r;
          }),
        };
      })
    );
    playSound('success');
    showToast('บันทึกตัวเลขมิเตอร์น้ำ-ไฟเรียบร้อย', 'success');
  };

  // Generate Invoices 1-Click
  const generateInvoices = (hotelId, monthName = 'พฤศจิกายน 2569') => {
    const hotel = hotels.find((h) => h.id === hotelId);
    if (!hotel) return;

    const occupied = hotel.rooms.filter((r) => r.status === 'occupied' && r.tenant);
    if (occupied.length === 0) {
      showToast('ไม่พบห้องที่มีผู้เข้าพักสำหรับออกบิล', 'alert');
      return;
    }

    const newInvoices = occupied.map((r) => {
      const waterUnits = Math.max(0, (r.waterMeterCurr || 0) - (r.waterMeterPrev || 0));
      const elecUnits = Math.max(0, (r.elecMeterCurr || 0) - (r.elecMeterPrev || 0));
      const waterTotal = waterUnits * (hotel.utilityRates?.waterRatePerUnit || 18);
      const elecTotal = elecUnits * (hotel.utilityRates?.elecRatePerUnit || 8);
      const rentAmount = r.rateMonthly || 5000;
      const commonFee = hotel.utilityRates?.commonFeeMonthly || 300;
      const totalAmount = rentAmount + waterTotal + elecTotal + commonFee;

      return {
        id: `INV-${Date.now().toString().slice(-5)}-${r.number}`,
        roomId: r.id,
        roomNumber: r.number,
        tenantName: r.tenant.name,
        month: monthName,
        issuedDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
        paidDate: null,
        status: 'pending',
        rentAmount,
        waterUnits,
        waterPrev: r.waterMeterPrev || 0,
        waterCurr: r.waterMeterCurr || 0,
        waterRate: hotel.utilityRates?.waterRatePerUnit || 18,
        waterTotal,
        elecUnits,
        elecPrev: r.elecMeterPrev || 0,
        elecCurr: r.elecMeterCurr || 0,
        elecRate: hotel.utilityRates?.elecRatePerUnit || 8,
        elecTotal,
        commonFee,
        addonFees: 0,
        totalAmount,
      };
    });

    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, invoices: [...newInvoices, ...(h.invoices || [])] } : h))
    );
    playSound('success');
    showToast(`ออกบิลประจำเดือนสำเร็จ ${newInvoices.length} ห้อง`, 'success');
  };

  // Mark invoice paid
  const markInvoicePaid = (hotelId, invoiceId) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          invoices: h.invoices.map((inv) => {
            if (inv.id === invoiceId) {
              const recNo = `REC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
              return {
                ...inv,
                status: 'paid',
                paidDate: new Date().toLocaleString('th-TH'),
                receiptNo: recNo,
              };
            }
            return inv;
          }),
        };
      })
    );
    playSound('success');
    showToast('บันทึกการชำระเงินและออกใบเสร็จเรียบร้อย!', 'success');
  };

  // Book Room from Public
  const bookRoom = (hotelId, roomId, bookingData) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => {
            if (r.id === roomId) {
              return {
                ...r,
                status: 'reserved',
                tenant: {
                  name: bookingData.guestName,
                  phone: bookingData.guestPhone,
                  checkInDate: bookingData.checkInDate,
                  checkOutDate: bookingData.checkOutDate,
                  token: `LUM-${r.number}-BOOK`,
                },
              };
            }
            return r;
          }),
        };
      })
    );
    playSound('success');
    showToast(`จองห้องพักสำเร็จ! ข้อมูลถูกส่งเข้าสู่ระบบของโรงแรมเรียบร้อย`, 'success');
  };

  // Maintenance tickets
  const createMaintenance = (hotelId, ticketData) => {
    const newTicket = {
      id: `MNT-${Math.floor(100 + Math.random() * 900)}`,
      roomId: ticketData.roomId,
      roomNumber: ticketData.roomNumber,
      category: ticketData.category,
      title: ticketData.title,
      description: ticketData.description,
      status: 'pending',
      priority: ticketData.priority || 'normal',
      reportedDate: new Date().toLocaleString('th-TH', { hour12: false }),
      reportedBy: ticketData.reportedBy,
      notes: 'รับเรื่องแล้ว รอช่างนิติตรวจสอบ',
    };

    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, maintenanceList: [newTicket, ...(h.maintenanceList || [])] } : h))
    );
    playSound('success');
    showToast('ส่งใบแจ้งซ่อมสำเร็จ นิติได้รับเรื่องแล้ว', 'success');
  };

  const updateMaintenance = (hotelId, ticketId, status, notes) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          maintenanceList: h.maintenanceList.map((m) =>
            m.id === ticketId
              ? {
                  ...m,
                  status,
                  notes: notes !== undefined ? notes : m.notes,
                  completedDate: status === 'completed' ? new Date().toLocaleString('th-TH') : m.completedDate,
                }
              : m
          ),
        };
      })
    );
    playSound('pop');
    showToast('อัปเดตสถานะงานซ่อมเรียบร้อย', 'success');
  };

  return (
    <HotelPlatformContext.Provider
      value={{
        hotels,
        route,
        navigate,
        auth,
        login,
        logout,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isSuperAdminModalOpen,
        setIsSuperAdminModalOpen,
        selectedReceiptInvoice,
        setSelectedReceiptInvoice,
        toastMessage,
        showToast,
        createHotelWithLicense,
        updateHotelProfile,
        updateRoomStatus,
        checkInGuest,
        checkOutGuest,
        recordMeter,
        generateInvoices,
        markInvoicePaid,
        bookRoom,
        createMaintenance,
        updateMaintenance,
      }}
    >
      {children}
    </HotelPlatformContext.Provider>
  );
};

export const useHotelPlatform = () => {
  const context = useContext(HotelPlatformContext);
  if (!context) {
    throw new Error('useHotelPlatform must be used within HotelPlatformProvider');
  }
  return context;
};
