import React, { useState, useEffect, useContext, useMemo } from 'react';
import {
  ShieldCheck,
  Store,
  Key,
  Smartphone,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Lock,
  Unlock,
  RefreshCw,
  Search,
  ExternalLink,
  ArrowLeft,
  Copy,
  QrCode,
  Globe,
  Check,
  X,
  Share2,
  Users,
  Mail,
  Send,
  Maximize2,
  Minimize2,
  LogOut,
  ChevronRight,
  Filter,
  Clock,
  Phone,
  Layers,
  Sparkles,
  Database
} from 'lucide-react';
import { getResaleDatabase, saveResaleDatabase, getDeviceId, generateCustomerStoreUrl, generateStorePosUrl } from '../data/resale';
import { sound } from '../utils/audio';
import { generateWindowsCdKey, DEMO_STORE_KEY } from '../utils/cdkey';
import { usePwaInstall } from '../utils/usePwaInstall';
import { toggleFullscreen, isFullscreenActive } from '../utils/fullscreen';
import InstallAppModal from './InstallAppModal';
import ModernModalDialog from './ModernModalDialog';
import { fetchStoresFromMaster, syncStoreToMaster, deleteStoreFromMaster } from '../services/supabaseMaster';
import { MasterAdminContext, getDeviceSecurityFingerprint, getDeviceLockoutStatus } from './MasterAdminLoginGate';

export default function ResaleOwnerPortal({ onExit }) {
  const { logout: masterLogout, adminEmail } = useContext(MasterAdminContext);
  const { isInstallable, isInstalled, platform, triggerInstall, deferredPrompt } = usePwaInstall();
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [modernDialog, setModernDialog] = useState(null);
  const [stores, setStores] = useState(getResaleDatabase);
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0]?.storeId || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedPack, setCopiedPack] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [qrModalStore, setQrModalStore] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileStorePickerOpen, setIsMobileStorePickerOpen] = useState(false);

  // Fullscreen event listener
  useEffect(() => {
    const handleFs = () => setIsFullscreen(isFullscreenActive());
    document.addEventListener('fullscreenchange', handleFs);
    document.addEventListener('webkitfullscreenchange', handleFs);
    return () => {
      document.removeEventListener('fullscreenchange', handleFs);
      document.removeEventListener('webkitfullscreenchange', handleFs);
    };
  }, []);

  // Sync stores from Supabase Master
  useEffect(() => {
    fetchStoresFromMaster()
      .then((dbStores) => {
        if (dbStores && dbStores.length > 0) {
          setStores((prev) => {
            const map = new Map(prev.map((s) => [s.storeId, s]));
            dbStores.forEach((d) => map.set(d.storeId, { ...(map.get(d.storeId) || {}), ...d }));
            const merged = Array.from(map.values());
            saveResaleDatabase(merged);
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  // Hub View Tab: 'stores' | 'admin_resets'
  const [hubTab, setHubTab] = useState('stores');
  const [adminResetFilter, setAdminResetFilter] = useState('all'); // 'all' | 'pending' | 'resolved'
  const [adminResetRequests, setAdminResetRequests] = useState(() => {
    try {
      const raw = localStorage.getItem('neon_boba_store_admin_reset_requests');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      {
        id: 'SAR-201',
        storeId: 'STORE-8891',
        storeName: 'ร้านชาสยาม Siam Tea & Coffee',
        ownerKey: 'VK7JG-NPHTM-C97JM-9MPGT-3V66T',
        adminUser: 'admin',
        adminEmail: 'owner@siamtea.com',
        contactPhone: '089-876-5432',
        reason: 'เปลี่ยนโทรศัพท์ใหม่ ลืมรหัสผ่าน Admin และเข้าถึงอีเมลเดิมไม่ได้',
        status: 'pending',
        createdAt: new Date(Date.now() - 7200000).toISOString()
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('neon_boba_store_admin_reset_requests', JSON.stringify(adminResetRequests));
    } catch {}
  }, [adminResetRequests]);

  const [resolvingAdminReq, setResolvingAdminReq] = useState(null);
  const [assignedAdminPass, setAssignedAdminPass] = useState('admin1234');
  const [copiedResetPack, setCopiedResetPack] = useState(null);

  // Add Store Form Modal State
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [newStoreEdition, setNewStoreEdition] = useState('lite'); // 'lite' (Google Sheets) | 'full' (Cloud DB)
  const [newStoreName, setNewStoreName] = useState('');
  const [newStoreSlug, setNewStoreSlug] = useState('');
  const [newStoreId, setNewStoreId] = useState(`STORE-${Math.floor(1000 + Math.random() * 9000)}`);
  const [newOwnerKey, setNewOwnerKey] = useState(generateWindowsCdKey);
  const [newAdminUser, setNewAdminUser] = useState('admin');
  const [newAdminPass, setNewAdminPass] = useState(() => `pass${Math.floor(1000 + Math.random() * 9000)}`);
  const [newExpiryYears, setNewExpiryYears] = useState(1);
  const [newMaxDevices, setNewMaxDevices] = useState(3);
  const [newContact, setNewContact] = useState('');
  const [newSpreadsheetId, setNewSpreadsheetId] = useState('');

  // Add Branch Modal State
  const [isAddBranchOpen, setIsAddBranchOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchKey, setNewBranchKey] = useState(generateWindowsCdKey);

  // Manual Add Device Modal State
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [manualDevId, setManualDevId] = useState('');
  const [manualDevName, setManualDevName] = useState('');

  // Active Store
  const selectedStore = stores.find((s) => s.storeId === selectedStoreId) || stores[0];

  // Filtered Stores by Search Query
  const filteredStores = useMemo(() => {
    if (!searchQuery.trim()) return stores;
    const q = searchQuery.toLowerCase().trim();
    return stores.filter(
      (s) =>
        s.storeName?.toLowerCase().includes(q) ||
        s.storeId?.toLowerCase().includes(q) ||
        s.storeSlug?.toLowerCase().includes(q) ||
        s.contactPerson?.toLowerCase().includes(q) ||
        s.ownerKey?.toLowerCase().includes(q)
    );
  }, [stores, searchQuery]);

  // High-level KPI metrics
  const activeStoresCount = stores.filter((s) => new Date(s.expiry).getTime() >= Date.now()).length;
  const expiredStoresCount = stores.length - activeStoresCount;
  const totalAllocatedDevices = stores.reduce((sum, s) => sum + (s.authorizedDevices?.length || 0), 0);
  const totalMaxDevices = stores.reduce((sum, s) => sum + (s.maxDevices || 0), 0);
  const pendingAdminResetsCount = adminResetRequests.filter((r) => r.status === 'pending').length;

  const handleResolveAdminPassword = () => {
    if (!resolvingAdminReq || !assignedAdminPass.trim()) return;
    sound.cashRegister();
    const cleanPass = assignedAdminPass.trim();

    // 1. Update requests list
    const updatedRequests = adminResetRequests.map((req) =>
      req.id === resolvingAdminReq.id
        ? {
            ...req,
            status: 'resolved',
            assignedPass: cleanPass,
            resolvedAt: new Date().toISOString()
          }
        : req
    );
    setAdminResetRequests(updatedRequests);
    try {
      localStorage.setItem('neon_boba_store_admin_reset_requests', JSON.stringify(updatedRequests));
    } catch {}

    // 2. Update store in stores state & resale database
    const updatedStores = stores.map((s) => {
      if (s.storeId === resolvingAdminReq.storeId || s.ownerKey === resolvingAdminReq.ownerKey) {
        return { ...s, adminPass: cleanPass };
      }
      return s;
    });
    setStores(updatedStores);
    saveResaleDatabase(updatedStores);

    // Also update local store credentials if in same session
    try {
      const creds = { adminUser: resolvingAdminReq.adminUser || 'admin', adminPass: cleanPass };
      localStorage.setItem('neon_boba_admin_creds_v2', JSON.stringify(creds));
    } catch {}

    setResolvingAdminReq(null);
  };

  const handleCopyResolvedInfo = (req) => {
    sound.tap();
    const reqStore = stores.find((s) => s.storeId === req.storeId || s.ownerKey === req.ownerKey);
    const isLite = reqStore?.edition === 'lite' || !!reqStore?.spreadsheetId;
    const posUrl = isLite ? 'https://imposlite.web.app' : 'https://iampos.web.app/';
    const pass = req.assignedPass || 'admin1234';
    const text = `🔐 ข้อมูลรหัสผ่านใหม่ระบบ POS - ร้าน ${req.storeName}
🏷️ รุ่นระบบ: ${isLite ? '🟢 IAM POS Lite (Google Sheets)' : '🟣 IAM POS Pro (Cloud Master DB)'}
-----------------------------------------------------------
🌐 หน้าร้าน POS: ${posUrl}
🔑 Store License Key: ${req.ownerKey}
👤 Username: ${req.adminUser || 'admin'}
🔑 Password ใหม่: ${pass}
-----------------------------------------------------------
ท่านสามารถใช้รหัสผ่านนี้เข้าสู่ระบบหลังร้านได้ทันที`;

    navigator.clipboard.writeText(text);
    setCopiedResetPack(req.id);
    setTimeout(() => setCopiedResetPack(null), 2500);
  };

  const handleUpdateStoreSlug = (storeId, newSlug) => {
    const cleanSlug = newSlug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const updated = stores.map((s) => (s.storeId === storeId ? { ...s, storeSlug: cleanSlug } : s));
    setStores(updated);
    saveResaleDatabase(updated);
  };

  const handleUpdateStoreSpreadsheetId = (storeId, newSpreadsheetId) => {
    const updated = stores.map((s) => (s.storeId === storeId ? { ...s, spreadsheetId: newSpreadsheetId } : s));
    setStores(updated);
    saveResaleDatabase(updated);
    const targetStore = updated.find((s) => s.storeId === storeId);
    if (targetStore) syncStoreToMaster(targetStore).catch(() => {});
  };

  const copyStoreKey = (key) => {
    sound.tap();
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const copyCustomerUrl = (store) => {
    sound.tap();
    const url = generateCustomerStoreUrl(store);
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const copyCredentialsPack = (store) => {
    sound.tap();
    const isLite = store.edition === 'lite' || !!store.spreadsheetId;
    const posUrl = generateStorePosUrl(store);
    const custUrl = generateCustomerStoreUrl(store);
    const branchListText = (store.branches || [])
      .map((b) => `   - ${b.name}: License Key: ${b.branchKey}`)
      .join('\n');

    const text = `📦 ข้อมูลการส่งมอบระบบ POS - ${store.storeName}
🏷️ รุ่นระบบ: ${isLite ? '🟢 IAM POS Lite (Google Sheets / Drive Database)' : '🟣 IAM POS Pro (Supabase Cloud Master DB)'}
-----------------------------------------------------------
🌐 หน้าร้าน POS / ล็อกอินแคชเชียร์:
   ${posUrl}

🔑 Store License Key (Windows CD-Key 25 หลัก):
   ${store.ownerKey}

👤 บัญชีผู้ดูแลร้าน (Admin Credentials):
   - Username: ${store.adminUser || 'admin'}
   - Password: ${store.adminPass || 'admin1234'}

📱 ลิงก์จอลูกค้าสั่งออนไลน์ (Customer Ordering URL):
   ${custUrl}

${store.spreadsheetId ? `📊 Google Sheets Database (ชีตข้อมูลของร้านนี้):
   https://docs.google.com/spreadsheets/d/${store.spreadsheetId}/edit
` : ''}🏪 สาขาและ Branch License Keys:
${branchListText || '   - สาขาหลัก: พร้อมใช้งาน'}

💻 โควต้าอุปกรณ์: ${store.maxDevices} เครื่อง
⏳ วันหมดอายุลิขสิทธิ์: ${new Date(store.expiry).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
-----------------------------------------------------------
คู่มือการเริ่มใช้งาน:
1. เปิดเบราว์เซอร์ไปที่ ${posUrl}
2. กรอก Store License Key, Username, และ Password ด้านบน
3. เริ่มขายเครื่องดื่มและจัดการสต็อกได้ทันที!
`;

    navigator.clipboard.writeText(text);
    setCopiedPack(true);
    setTimeout(() => setCopiedPack(false), 2500);
  };

  const handleDeleteStore = (storeId) => {
    const target = stores.find((s) => s.storeId === storeId);
    if (!target) return;
    sound.tap();
    setModernDialog({
      type: 'confirm',
      title: `ยืนยันการลบร้าน ${target.storeName}`,
      message: `คุณต้องการลบร้านค้านี้ออกจากระบบอย่างถาวรหรือไม่? ระบบจะทำการ Cascade ลบข้อมูลเมนู, สต็อก, พนักงาน, สาขา, ออเดอร์, และสมาชิกของร้านนี้บน Supabase ทั้งหมดทันที!`,
      confirmText: 'ยืนยันลบร้านค้า (CASCADE)',
      cancelText: 'ยกเลิก',
      onConfirm: async () => {
        sound.alert();
        const updated = stores.filter((s) => s.storeId !== storeId);
        setStores(updated);
        saveResaleDatabase(updated);
        if (selectedStoreId === storeId) {
          setSelectedStoreId(updated[0]?.storeId || '');
        }
        await deleteStoreFromMaster(storeId);
        setModernDialog(null);
      },
      onCancel: () => setModernDialog(null)
    });
  };

  const handleCreateStore = () => {
    if (!newStoreName.trim()) {
      sound.alert();
      setModernDialog({
        type: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        message: 'กรุณากรอกชื่อร้านค้า',
        confirmText: 'รับทราบ',
        onConfirm: () => setModernDialog(null)
      });
      return;
    }

    if (newOwnerKey.trim().toUpperCase() === DEMO_STORE_KEY) {
      sound.alert();
      setModernDialog({
        type: 'warning',
        title: 'ไม่อนุญาตให้ใช้ Demo Key',
        message: 'คีย์นี้คือคีย์สำหรับห้องทดลอง Sandbox (Demo Key) เท่านั้น! ไม่อนุญาตให้นำมาลงทะเบียนร้านค้าใหม่ กรุณากดสร้างคีย์ใหม่ หรือใช้คีย์ลิขสิทธิ์จริง',
        confirmText: 'รับทราบ',
        onConfirm: () => setModernDialog(null)
      });
      return;
    }

    sound.tap();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + Number(newExpiryYears));

    const finalSlug = (newStoreSlug.trim() || newStoreName.trim())
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-');

    let cleanSsId = newSpreadsheetId.trim();
    const match = cleanSsId.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1]) cleanSsId = match[1];

    const newStoreObj = {
      storeId: newStoreId.trim(),
      storeSlug: finalSlug,
      storeName: newStoreName.trim(),
      ownerKey: newOwnerKey.trim().toUpperCase(),
      adminUser: newAdminUser.trim() || 'admin',
      adminPass: newAdminPass.trim() || 'admin1234',
      contactPerson: newContact.trim() || 'ผู้จัดการร้าน',
      edition: newStoreEdition,
      spreadsheetId: cleanSsId,
      expiry: expiryDate.toISOString(),
      maxDevices: Number(newMaxDevices),
      authorizedDevices: [],
      staffMembers: [
        { id: 'st-01', name: 'สมชาย แคชเชียร์', username: 'cashier', password: '1234', role: 'cashier', branchId: 'br-01' },
        { id: 'st-02', name: 'สมหญิง บาริสต้า', username: 'barista', password: '1234', role: 'barista', branchId: 'br-01' }
      ],
      branches: [
        {
          id: `br-${Date.now()}`,
          name: `${newStoreName.trim()} (สาขาหลัก)`,
          branchKey: generateWindowsCdKey(),
          edition: newStoreEdition
        }
      ]
    };

    const updated = [newStoreObj, ...stores];
    setStores(updated);
    saveResaleDatabase(updated);
    syncStoreToMaster(newStoreObj);
    setSelectedStoreId(newStoreObj.storeId);
    setIsAddStoreOpen(false);
    setNewStoreName('');
    setNewStoreSlug('');
    setNewContact('');
    setNewSpreadsheetId('');
    setNewStoreEdition('lite');
    setNewOwnerKey(generateWindowsCdKey());
    sound.cashRegister();
  };

  const handleAddBranchToStore = () => {
    if (!newBranchName.trim()) {
      sound.alert();
      setModernDialog({
        type: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        message: 'กรุณากรอกชื่อสาขา',
        confirmText: 'รับทราบ',
        onConfirm: () => setModernDialog(null)
      });
      return;
    }
    sound.tap();
    const newBr = {
      id: `br-${Date.now()}`,
      name: newBranchName.trim(),
      branchKey: newBranchKey.trim().toUpperCase() || generateWindowsCdKey()
    };
    let updatedTargetStore = null;
    const updated = stores.map((s) => {
      if (s.storeId === selectedStore.storeId) {
        updatedTargetStore = {
          ...s,
          branches: [...(s.branches || []), newBr]
        };
        return updatedTargetStore;
      }
      return s;
    });
    setStores(updated);
    saveResaleDatabase(updated);
    if (updatedTargetStore) syncStoreToMaster(updatedTargetStore);
    setIsAddBranchOpen(false);
    setNewBranchName('');
    setNewBranchKey(generateWindowsCdKey());
    sound.cashRegister();
  };

  const handleDeleteBranchFromStore = (branchId) => {
    sound.tap();
    setModernDialog({
      type: 'confirm',
      title: 'ยืนยันการลบสาขา',
      message: 'ต้องการลบสาขานี้ออกจากร้านค้าหรือไม่?',
      confirmText: 'ยืนยันลบ',
      cancelText: 'ยกเลิก',
      onConfirm: () => {
        let updatedTargetStore = null;
        const updated = stores.map((s) => {
          if (s.storeId === selectedStore.storeId) {
            updatedTargetStore = {
              ...s,
              branches: (s.branches || []).filter((b) => b.id !== branchId)
            };
            return updatedTargetStore;
          }
          return s;
        });
        setStores(updated);
        saveResaleDatabase(updated);
        if (updatedTargetStore) syncStoreToMaster(updatedTargetStore);
        setModernDialog(null);
      },
      onCancel: () => setModernDialog(null)
    });
  };

  const handleToggleDeviceApproval = (deviceId) => {
    sound.tap();
    let updatedTargetStore = null;
    const updated = stores.map((s) => {
      if (s.storeId === selectedStore.storeId) {
        updatedTargetStore = {
          ...s,
          authorizedDevices: s.authorizedDevices.map((d) =>
            d.id === deviceId
              ? { ...d, status: d.status === 'approved' ? 'blocked' : 'approved', isApproved: d.status !== 'approved' }
              : d
          )
        };
        return updatedTargetStore;
      }
      return s;
    });
    setStores(updated);
    saveResaleDatabase(updated);
    if (updatedTargetStore) syncStoreToMaster(updatedTargetStore);
  };

  const handleDeleteDevice = (deviceId) => {
    sound.tap();
    setModernDialog({
      type: 'confirm',
      title: 'ยืนยันการลบอุปกรณ์',
      message: `ต้องการลบอุปกรณ์ ${deviceId} ออกจากร้านค้านี้หรือไม่?`,
      confirmText: 'ยืนยันลบ',
      cancelText: 'ยกเลิก',
      onConfirm: () => {
        let updatedTargetStore = null;
        const updated = stores.map((s) => {
          if (s.storeId === selectedStore.storeId) {
            updatedTargetStore = {
              ...s,
              authorizedDevices: s.authorizedDevices.filter((d) => d.id !== deviceId)
            };
            return updatedTargetStore;
          }
          return s;
        });
        setStores(updated);
        saveResaleDatabase(updated);
        if (updatedTargetStore) syncStoreToMaster(updatedTargetStore);
        setModernDialog(null);
      },
      onCancel: () => setModernDialog(null)
    });
  };

  const handleAddDeviceToStore = () => {
    if (!manualDevId.trim()) return;
    sound.tap();
    const cleanId = manualDevId.trim().toUpperCase();

    let updatedTargetStore = null;
    const updated = stores.map((s) => {
      if (s.storeId === selectedStore.storeId) {
        if (s.authorizedDevices.some((d) => d.id === cleanId)) {
          sound.alert();
          setModernDialog({
            type: 'warning',
            title: 'อุปกรณ์ซ้ำ',
            message: 'อุปกรณ์นี้มีอยู่ในระบบแล้ว',
            confirmText: 'รับทราบ',
            onConfirm: () => setModernDialog(null)
          });
          return s;
        }
        updatedTargetStore = {
          ...s,
          authorizedDevices: [
            ...s.authorizedDevices,
            {
              id: cleanId,
              name: manualDevName.trim() || 'เครื่อง POS เพิ่มเติม',
              addedAt: new Date().toISOString(),
              status: 'approved',
              isApproved: true
            }
          ]
        };
        return updatedTargetStore;
      }
      return s;
    });

    setStores(updated);
    saveResaleDatabase(updated);
    if (updatedTargetStore) syncStoreToMaster(updatedTargetStore);
    setIsAddDeviceOpen(false);
    setManualDevId('');
    setManualDevName('');
  };

  return (
    <div className="flex-1 flex flex-col h-full max-h-full w-full max-w-full bg-[#07090E] text-[#F3F4F6] overflow-hidden font-['Prompt',sans-serif]">
      {/* ================= 1. SUPER ADMIN HEADER (Compact & Responsive) ================= */}
      <header className="bg-[#0E121C] border-b border-[#1E2536] px-3 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2.5 shrink-0 z-20">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/30 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-sm">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="font-black text-sm sm:text-base text-white tracking-wider leading-none">
                LICENSING HUB
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 shrink-0">
                MASTER ADMIN
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#9CA3AF] truncate hidden xs:block mt-0.5">
              ศูนย์กลางควบคุมสิทธิ์ร้านค้า, Windows CD-Key และรีเซ็ตรหัสผ่าน
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* PWA Install Button */}
          <button
            type="button"
            onClick={() => {
              sound.tap();
              if (deferredPrompt) {
                triggerInstall();
              } else {
                setIsInstallModalOpen(true);
              }
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors active-press shadow-xs cursor-pointer"
            title="ติดตั้งแอป LicensApp บนเครื่อง / หน้าจอมือถือ"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">ติดตั้งแอป</span>
            <span className="sm:hidden text-[11px]">แอป</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => {
              sound.tap();
              toggleFullscreen();
            }}
            title={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'เปิดแอปเต็มจอ'}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#1A202E] hover:bg-[#252E42] border border-[#2D384E] flex items-center justify-center text-slate-300 hover:text-white transition-colors active-press cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            )}
          </button>

          {/* Back to POS Button */}
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1A202E] hover:bg-[#252E42] border border-[#2D384E] text-xs font-semibold text-slate-300 hover:text-white transition-colors active-press cursor-pointer"
            title="กลับไปยังหน้าร้าน POS"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden md:inline">หน้าร้าน POS</span>
          </button>

          {/* Master Admin Logout */}
          {masterLogout && (
            <button
              type="button"
              onClick={() => {
                sound.tap();
                masterLogout();
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-red-600/15 hover:bg-red-600/30 border border-red-500/30 text-red-300 hover:text-white text-xs font-bold transition-all active-press cursor-pointer"
              title="ออกจากระบบ Master Admin"
            >
              <LogOut className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">ออก</span>
            </button>
          )}
        </div>
      </header>

      {/* ================= 2. RESPONSIVE TAB SEGMENTED BAR ================= */}
      <div className="bg-[#0A0D15] border-b border-[#1E2536] px-3 sm:px-6 py-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              sound.tap();
              setHubTab('stores');
            }}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all active-press cursor-pointer ${
              hubTab === 'stores'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-[#121622] text-[#9CA3AF] hover:text-white border border-[#1E2536]'
            }`}
          >
            <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">จัดการร้านค้า ({stores.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.tap();
              setHubTab('admin_resets');
            }}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all active-press cursor-pointer relative ${
              hubTab === 'admin_resets'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                : 'bg-[#121622] text-[#9CA3AF] hover:text-white border border-[#1E2536]'
            }`}
          >
            <Key className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400 shrink-0" />
            <span className="truncate">รีเซ็ตรหัส Admin</span>
            {pendingAdminResetsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-bold animate-pulse shrink-0">
                {pendingAdminResetsCount}
              </span>
            )}
          </button>
        </div>

        {/* Desktop Quick Indicator */}
        <div className="hidden lg:flex items-center gap-3 text-xs text-slate-400 font-medium">
          <span>ออนไลน์: <strong className="text-emerald-400">{activeStoresCount}</strong> ร้าน</span>
          <span>•</span>
          <span>อุปกรณ์: <strong className="text-amber-400">{totalAllocatedDevices}</strong>/{totalMaxDevices} เครื่อง</span>
        </div>
      </div>

      {/* ================= 3. TAB 1: STORES LICENSING WORKSPACE ================= */}
      {hubTab === 'stores' && (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
          {/* ----- MOBILE ONLY: STORE SELECTOR PILL & ACTION BAR (< lg) ----- */}
          <div className="lg:hidden p-2.5 bg-[#0C101A] border-b border-[#1E2536] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.tap();
                setIsMobileStorePickerOpen(true);
              }}
              className="flex-1 min-w-0 bg-[#141A28] border border-[#253249] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer active-press"
            >
              <div className="min-w-0 flex items-center gap-2">
                <Store className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0 truncate">
                  <div className="font-bold text-xs text-white truncate">{selectedStore?.storeName}</div>
                  <div className="text-[10px] text-amber-400 font-mono">{selectedStore?.storeId}</div>
                </div>
              </div>
              <span className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold text-[10px] shrink-0 flex items-center gap-1">
                <span>สลับร้าน</span>
                <ChevronRight className="w-3 h-3" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.tap();
                setNewStoreId(`STORE-${Math.floor(1000 + Math.random() * 9000)}`);
                setNewOwnerKey(generateWindowsCdKey());
                setIsAddStoreOpen(true);
              }}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 active-press shrink-0 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ ร้านใหม่</span>
            </button>
          </div>

          {/* ----- DESKTOP SIDEBAR: CLIENT STORE LIST (>= lg) ----- */}
          <div className="hidden lg:flex w-80 xl:w-96 bg-[#0B0E17] border-r border-[#1E2536] flex-col shrink-0 overflow-hidden">
            {/* Search and Add Store Header */}
            <div className="p-3.5 border-b border-[#1E2536] space-y-2.5 bg-[#0D111C]">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-amber-500" />
                  <span>ร้านค้าของลูกค้า ({stores.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    setNewStoreId(`STORE-${Math.floor(1000 + Math.random() * 9000)}`);
                    setNewOwnerKey(generateWindowsCdKey());
                    setIsAddStoreOpen(true);
                  }}
                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1 active-press cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>สร้างร้าน</span>
                </button>
              </div>

              {/* Real-time Store Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อร้าน, ID, CD-Key..."
                  className="w-full bg-[#141A28] border border-[#232E42] rounded-xl pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Store Cards List */}
            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {filteredStores.map((st) => {
                const isSelected = st.storeId === selectedStore?.storeId;
                const isExpired = new Date(st.expiry).getTime() < Date.now();

                return (
                  <div
                    key={st.storeId}
                    onClick={() => {
                      sound.tap();
                      setSelectedStoreId(st.storeId);
                    }}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all active-press ${
                      isSelected
                        ? 'bg-[#182133] border-amber-500 shadow-md shadow-amber-500/10'
                        : 'bg-[#111622] border-[#1E2536] hover:bg-[#151C2C]'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[10px] text-amber-400 font-bold">{st.storeId}</span>
                          {st.edition === 'lite' || !!st.spreadsheetId ? (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-0.5">
                              <Database className="w-2.5 h-2.5 text-emerald-400" />
                              <span>Lite (Sheets)</span>
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5 text-purple-400" />
                              <span>Pro (Cloud)</span>
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-xs text-white truncate mt-0.5">{st.storeName}</h4>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">{st.contactPerson}</p>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                          isExpired
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {isExpired ? 'หมดอายุ' : 'ACTIVE'}
                      </span>
                    </div>

                    <div className="mt-2 pt-2 border-t border-[#1E2536] flex justify-between items-center text-[10px] text-slate-400 font-mono">
                      <span>อุปกรณ์: {st.authorizedDevices?.length || 0}/{st.maxDevices}</span>
                      <span>หมดอายุ: {new Date(st.expiry).toLocaleDateString('th-TH')}</span>
                    </div>
                  </div>
                );
              })}
              {filteredStores.length === 0 && (
                <div className="text-center py-10 text-xs text-slate-500">
                  ไม่พบร้านค้าที่ตรงกับ "{searchQuery}"
                </div>
              )}
            </div>
          </div>

          {/* ----- STORE DETAILS & WORKSPACE (Full-height & Responsive) ----- */}
          {selectedStore ? (
            <div className="flex-1 flex flex-col overflow-y-auto p-3 sm:p-5 lg:p-6 space-y-4 sm:space-y-5">
              {/* Quick KPI Stat Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <div className="p-3 rounded-2xl bg-[#111622] border border-[#1E2536] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block truncate">ร้านค้าในระบบ</span>
                    <span className="text-sm sm:text-base font-black text-white font-mono">{stores.length}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#111622] border border-[#1E2536] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block truncate">เปิดใช้งานปกติ</span>
                    <span className="text-sm sm:text-base font-black text-emerald-400 font-mono">{activeStoresCount}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#111622] border border-[#1E2536] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block truncate">อุปกรณ์ที่ใช้</span>
                    <span className="text-sm sm:text-base font-black text-white font-mono">{totalAllocatedDevices}/{totalMaxDevices}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#111622] border border-[#1E2536] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                    <Key className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block truncate">สาขาทั้งหมด</span>
                    <span className="text-sm sm:text-base font-black text-sky-400 font-mono">
                      {stores.reduce((sum, s) => sum + (s.branches?.length || 1), 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* CARD 1: Store Banner & CD-Key */}
              <div className="bg-[#111622] border border-[#1E2536] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                        {selectedStore.storeId}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {new Date(selectedStore.expiry).getTime() < Date.now() ? 'หมดอายุ' : 'ACTIVE'}
                      </span>
                      {selectedStore.edition === 'lite' || !!selectedStore.spreadsheetId ? (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <Database className="w-3 h-3 text-emerald-400" />
                          <span>IAM POS Lite (Google Sheets)</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-purple-400" />
                          <span>IAM POS Pro (Cloud Master DB)</span>
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white mt-1.5 leading-tight">{selectedStore.storeName}</h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-slate-400">
                      <span>ผู้ติดต่อ: <strong className="text-white">{selectedStore.contactPerson || '-'}</strong></span>
                      <span>
                        วันหมดอายุ:{' '}
                        <strong className="text-white">
                          {new Date(selectedStore.expiry).toLocaleDateString('th-TH', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </strong>
                      </span>
                      <span>โควต้า: <strong className="text-amber-400">{selectedStore.maxDevices} เครื่อง</strong></span>
                    </div>
                  </div>

                  {/* Top Action Buttons (Open POS & Delete Store) */}
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end flex-wrap">
                    <a
                      href={selectedStore.edition === 'lite' || !!selectedStore.spreadsheetId ? 'https://imposlite.web.app' : 'https://iampos.web.app/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-3 py-1.5 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active-press transition-all cursor-pointer shadow-sm ${
                        selectedStore.edition === 'lite' || !!selectedStore.spreadsheetId
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40'
                          : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-950/40'
                      }`}
                      title="เปิดหน้าร้าน POS ของระบบนี้"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{selectedStore.edition === 'lite' || !!selectedStore.spreadsheetId ? 'เปิดหน้าร้าน POS Lite' : 'เปิดหน้าร้าน POS Pro'}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDeleteStore(selectedStore.storeId)}
                      className="px-3 py-1.5 bg-red-950/30 hover:bg-red-900/50 text-red-400 hover:text-red-300 border border-red-800/40 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active-press transition-all cursor-pointer"
                      title="ลบร้านค้านี้ออกจากระบบอย่างถาวร (CASCADE)"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      <span>ลบร้านค้านี้</span>
                    </button>
                  </div>
                </div>

                {/* Prominent Store License Key Display Box */}
                <div className="bg-[#0B0E17] border border-amber-500/30 rounded-2xl p-3.5 sm:p-4 text-left space-y-2 shadow-inner">
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
                    <span className="flex items-center gap-1.5 font-bold text-amber-400 uppercase tracking-wider text-[10px]">
                      <Key className="w-3.5 h-3.5" />
                      <span>Store License Key (Windows CD-Key 25 หลัก)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => copyStoreKey(selectedStore.ownerKey)}
                      className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey ? 'คัดลอกคีย์แล้ว!' : 'คัดลอกคีย์'}</span>
                    </button>
                  </div>
                  <div className="font-mono font-black text-amber-400 text-base sm:text-xl tracking-wider select-all break-all">
                    {selectedStore.ownerKey}
                  </div>
                  <div className="pt-2 border-t border-[#1E2536] text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-4">
                      <span>Admin User: <strong className="text-white font-mono">{selectedStore.adminUser || 'admin'}</strong></span>
                      <span>Admin Pass: <strong className="text-white font-mono">{selectedStore.adminPass || 'admin1234'}</strong></span>
                    </div>
                  </div>
                </div>

                {/* 1-Click Share Credentials Button */}
                <button
                  type="button"
                  onClick={() => copyCredentialsPack(selectedStore)}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active-press transition-all cursor-pointer"
                  title="คัดลอกข้อความสรุปข้อมูลระบบทั้งหมด ส่งให้ลูกค้าทาง LINE / แชท ในคลิกเดียว"
                >
                  {copiedPack ? <Check className="w-4 h-4 text-slate-950" /> : <Share2 className="w-4 h-4 text-slate-950" />}
                  <span>{copiedPack ? 'คัดลอกชุดข้อมูลส่งมอบแล้ว!' : 'แชร์ข้อมูลส่งมอบให้ร้านค้า (1-Click LINE/แชท)'}</span>
                </button>
              </div>

              {/* CARD 2: Customer Ordering URL & QR Code Standee */}
              <div className="bg-[#0E1524] border border-[#1E2E4A] rounded-3xl p-4 sm:p-5 shadow-xl flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                    <h3 className="font-bold text-sm text-white">URL จอลูกค้าสั่งออนไลน์ (Customer Ordering URL)</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 shrink-0">
                      เฉพาะร้านนี้
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    ส่งลิงก์นี้ หรือ ปริ้นต์ป้าย QR Code ตั้งโต๊ะ ลูกค้าสามารถสแกนสั่งจากโต๊ะและส่งออเดอร์เข้าหลังร้านนี้โดยตรง
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-slate-400">Custom Slug:</span>
                    <input
                      type="text"
                      value={selectedStore.storeSlug || ''}
                      onChange={(e) => handleUpdateStoreSlug(selectedStore.storeId, e.target.value)}
                      placeholder="เช่น neonboba, siamtea"
                      className="bg-[#182133] border border-[#2D3E60] rounded-lg px-2.5 py-1 text-xs text-sky-400 font-mono focus:outline-none focus:border-sky-400 max-w-[160px]"
                    />
                    <span className="text-[11px] text-slate-500">(เปลี่ยนได้ตามต้องการ)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto shrink-0">
                  <div className="bg-[#0B0E17] border border-[#1E2536] px-3.5 py-2.5 rounded-xl text-xs font-mono text-slate-300 select-all truncate flex-1 xl:max-w-xs">
                    {generateCustomerStoreUrl(selectedStore)}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCustomerUrl(selectedStore)}
                    className="px-3.5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all active-press cursor-pointer"
                    title="คัดลอกลิงก์จอลูกค้าสำหรับร้านนี้"
                  >
                    {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedUrl ? 'คัดลอกแล้ว!' : 'คัดลอก'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setQrModalStore(selectedStore);
                    }}
                    className="p-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 transition-colors cursor-pointer"
                    title="แสดง QR Code ตั้งโต๊ะสำหรับร้านนี้"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <a
                    href={generateCustomerStoreUrl(selectedStore)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-[#1A2333] hover:bg-[#253249] text-slate-400 hover:text-white border border-[#2A3850] transition-colors cursor-pointer"
                    title="เปิดทดสอบหน้าจอลูกค้าของร้านนี้ในแท็บใหม่"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* CARD 2.5: Google Sheets Database (Spreadsheet ID) Management for this Store */}
              <div className="bg-[#0E1524] border border-emerald-900/40 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <span>ฐานข้อมูล Google Sheets ของร้านนี้ (Spreadsheet ID)</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          จัดการจุดเดียวที่ License
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        หากลูกค้าสร้าง Google Sheets เอง หรือคุณสร้างแยกให้ ให้นำ Sheet ID หรือ URL มาใส่ที่นี่ เพื่อให้ระบบ POS ของร้านนี้ซิงค์ลงชีตดังกล่าวโดยอัตโนมัติ
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={selectedStore.spreadsheetId || ''}
                    onChange={(e) => {
                      let val = e.target.value.trim();
                      const match = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
                      if (match && match[1]) {
                        val = match[1];
                      }
                      handleUpdateStoreSpreadsheetId(selectedStore.storeId, val);
                    }}
                    placeholder="วาง Google Sheets ID หรือ URL ของชีต (เช่น 1A2b3C4d...)"
                    className="flex-1 bg-[#0B0E17] border border-[#1E2536] rounded-xl px-3.5 py-2 text-xs text-emerald-400 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  {selectedStore.spreadsheetId && (
                    <a
                      href={`https://docs.google.com/spreadsheets/d/${selectedStore.spreadsheetId}/edit`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <span>เปิด Google Sheet</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* CARD 3: Device Authorization Matrix (Responsive Cards on Mobile & Table on Desktop) */}
              <div className="bg-[#111622] border border-[#1E2536] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      <Smartphone className="w-5 h-5 text-purple-400" />
                      <span>จัดการสิทธิ์อุปกรณ์ที่ผูกกับร้านนี้ (Device Authorization)</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      จำกัดไม่ให้นำคีย์ไปเปิดใช้เกินจำนวนอุปกรณ์ที่ซื้อไว้ ({selectedStore.authorizedDevices?.length || 0}/{selectedStore.maxDevices} เครื่อง)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setIsAddDeviceOpen(true);
                    }}
                    className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shrink-0 active-press cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่ม Device ID</span>
                  </button>
                </div>

                {/* Mobile View: Device Cards (< md) */}
                <div className="md:hidden space-y-2.5">
                  {(selectedStore.authorizedDevices || []).map((dev) => (
                    <div key={dev.id} className="p-3 rounded-2xl bg-[#0B0E17] border border-[#1E2536] space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-mono font-bold text-white text-sm">{dev.id}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{dev.name}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            dev.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {dev.status === 'approved' ? 'อนุมัติแล้ว' : 'ถูกบล็อก'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-[#1E2536]">
                        <span>วันที่: {new Date(dev.addedAt).toLocaleDateString('th-TH')}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleDeviceApproval(dev.id)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                              dev.status === 'approved'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-emerald-500/20 text-emerald-400'
                            }`}
                          >
                            {dev.status === 'approved' ? 'บล็อก' : 'อนุมัติ'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDevice(dev.id)}
                            className="p-1 text-slate-500 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!selectedStore.authorizedDevices || selectedStore.authorizedDevices.length === 0) && (
                    <div className="py-6 text-center text-xs text-slate-500">
                      ยังไม่มีอุปกรณ์ผูกกับร้านค้านี้ (เมื่อเปิดแอปและใส่ Store Key จะปรากฏที่นี่)
                    </div>
                  )}
                </div>

                {/* Desktop View: Device Table (>= md) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0B0E17] text-slate-400 text-[10px] uppercase tracking-wider border-b border-[#1E2536]">
                      <tr>
                        <th className="py-3 px-4">Device ID (รหัสเครื่อง)</th>
                        <th className="py-3 px-4">ชื่ออุปกรณ์</th>
                        <th className="py-3 px-4">วันที่ผูกระบบ</th>
                        <th className="py-3 px-4">สถานะการอนุญาต</th>
                        <th className="py-3 px-4 text-right">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2536] text-slate-200">
                      {(selectedStore.authorizedDevices || []).map((dev) => (
                        <tr key={dev.id} className="hover:bg-[#151C2C] transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-white text-sm">
                            {dev.id}
                          </td>
                          <td className="py-3 px-4">{dev.name}</td>
                          <td className="py-3 px-4 text-slate-400">
                            {new Date(dev.addedAt).toLocaleDateString('th-TH')}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                dev.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : 'bg-red-500/20 text-red-400'
                              }`}
                            >
                              {dev.status === 'approved' ? 'อนุมัติแล้ว (Approved)' : 'ถูกบล็อก (Blocked)'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleToggleDeviceApproval(dev.id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold active-press ${
                                dev.status === 'approved'
                                  ? 'bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white'
                                  : 'bg-emerald-500/20 hover:bg-emerald-500 text-emerald-400 hover:text-white'
                              }`}
                            >
                              {dev.status === 'approved' ? 'บล็อก' : 'อนุมัติ'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDevice(dev.id)}
                              className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                              title="ลบอุปกรณ์"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {(!selectedStore.authorizedDevices || selectedStore.authorizedDevices.length === 0) && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            ยังไม่มีอุปกรณ์ที่ลงทะเบียนในร้านค้านี้ (เมื่อลูกค้าเปิดแอปครั้งแรกและกรอก Store Key จะขึ้นที่นี่)
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* CARD 4: Branch Keys for this Store */}
              <div className="bg-[#111622] border border-[#1E2536] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      <Store className="w-5 h-5 text-sky-400" />
                      <span>รหัสสาขาและ Branch Keys ที่ผูกกับร้านนี้ ({selectedStore.branches?.length || 0} สาขา)</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      ลูกค้าใช้คีย์เหล่านี้ในการกดปลดล็อคสาขาเพิ่มเติมในระบบ POS (รูปแบบ Windows CD-Key 25 หลัก)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setNewBranchName('');
                      setNewBranchKey(generateWindowsCdKey());
                      setIsAddBranchOpen(true);
                    }}
                    className="px-3.5 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shrink-0 active-press cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ เพิ่มสาขาของร้านนี้</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedStore.branches?.map((br, idx) => (
                    <div key={idx} className="bg-[#0B0E17] border border-[#1E2536] rounded-2xl p-4 flex justify-between items-center text-xs">
                      <div className="space-y-1 min-w-0 pr-2">
                        <div className="font-bold text-white text-sm truncate">{br.name}</div>
                        <div className="font-mono text-amber-400 text-xs font-bold select-all truncate">
                          Key: {br.branchKey}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            sound.tap();
                            navigator.clipboard.writeText(br.branchKey);
                            setModernDialog({
                              type: 'alert',
                              title: 'คัดลอก Branch Key สำเร็จ',
                              message: `คัดลอกคีย์: ${br.branchKey} เรียบร้อยแล้ว`,
                              confirmText: 'ตกลง',
                              onConfirm: () => setModernDialog(null)
                            });
                          }}
                          className="p-2 rounded-xl bg-[#1E2536] hover:bg-[#2A354C] text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="คัดลอก Branch Key"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        {(selectedStore.branches?.length || 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteBranchFromStore(br.id)}
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/30 text-red-400 transition-colors cursor-pointer"
                            title="ลบสาขา"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
              <Store className="w-12 h-12 mb-3 text-slate-600" />
              <h3 className="font-bold text-white text-base">ยังไม่ได้เลือกร้านค้า</h3>
              <p className="text-xs text-slate-400 mt-1">กรุณาเลือกร้านค้าจากรายการ หรือสร้างร้านค้าใหม่</p>
            </div>
          )}
        </div>
      )}

      {/* ================= 4. TAB 2: STORE ADMIN RESET REQUESTS VIEW ================= */}
      {hubTab === 'admin_resets' && (
        <div className="flex-1 flex flex-col p-3 sm:p-5 lg:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-[#0B0E17]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                <h3 className="font-bold text-base sm:text-lg text-white">
                  คำขอรีเซ็ตรหัสผ่านแอดมินร้านค้า (Store Admin Reset Requests)
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                จัดการคำขอจากเจ้าของร้านที่ลืมรหัสผ่านหรือเข้าถึงอีเมลเดิมไม่ได้ ผู้ดูแลระบบสามารถตรวจสอบและอนุมัติรหัสผ่านใหม่ได้ทันที
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex gap-1 p-1 bg-[#121622] border border-[#1E2536] rounded-xl text-xs font-semibold w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setAdminResetFilter('all')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  adminResetFilter === 'all'
                    ? 'bg-purple-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                ทั้งหมด ({adminResetRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminResetFilter('pending')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  adminResetFilter === 'pending'
                    ? 'bg-purple-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                รอดำเนินการ ({adminResetRequests.filter((r) => r.status === 'pending').length})
              </button>
              <button
                type="button"
                onClick={() => setAdminResetFilter('resolved')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  adminResetFilter === 'resolved'
                    ? 'bg-purple-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                อนุมัติแล้ว ({adminResetRequests.filter((r) => r.status === 'resolved').length})
              </button>
            </div>
          </div>

          {/* Mobile Requests View: Responsive Cards (< md) */}
          <div className="md:hidden space-y-3">
            {adminResetRequests
              .filter((req) => (adminResetFilter === 'all' ? true : req.status === adminResetFilter))
              .map((req) => (
                <div key={req.id} className="p-4 rounded-2xl bg-[#111622] border border-[#1E2536] space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono font-bold text-purple-400 text-xs block">{req.id}</span>
                      <h4 className="font-bold text-white text-sm">{req.storeName}</h4>
                      <span className="text-[10px] text-amber-400 font-mono">{req.storeId}</span>
                    </div>
                    {req.status === 'pending' ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                        รอดำเนินการ
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        อนุมัติแล้ว
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-400 space-y-1 bg-[#0B0E17] p-2.5 rounded-xl border border-[#1E2536]">
                    <div>ผู้ดูแล: <strong className="text-white">{req.adminUser || 'admin'}</strong> ({req.contactPhone})</div>
                    <div className="truncate">Store Key: <span className="font-mono text-slate-300">{req.ownerKey}</span></div>
                    <div className="text-slate-300">เหตุผล: {req.reason}</div>
                    {req.assignedPass && (
                      <div className="text-emerald-400 font-mono font-bold pt-1 border-t border-[#1E2536]">
                        รหัสผ่านใหม่: {req.assignedPass}
                      </div>
                    )}
                  </div>

                  <div className="pt-1">
                    {req.status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.tap();
                          setResolvingAdminReq(req);
                          setAssignedAdminPass('admin1234');
                        }}
                        className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl active-press shadow-xs cursor-pointer"
                      >
                        อนุมัติ & ตั้งรหัสใหม่
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyResolvedInfo(req)}
                          className="flex-1 py-2 bg-[#1E2536] hover:bg-[#252E42] text-amber-400 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {copiedResetPack === req.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedResetPack === req.id ? 'คัดลอกแล้ว' : 'แชร์รหัสใหม่'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.tap();
                            setResolvingAdminReq(req);
                            setAssignedAdminPass(req.assignedPass || 'admin1234');
                          }}
                          className="px-3 py-2 border border-[#2D384E] hover:border-purple-500 text-slate-400 hover:text-white rounded-xl text-xs cursor-pointer"
                        >
                          เปลี่ยนรหัส
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            {adminResetRequests.length === 0 && (
              <div className="py-12 text-center text-xs text-slate-500">
                ไม่มีคำขอรีเซ็ตรหัสผ่านแอดมินในระบบ
              </div>
            )}
          </div>

          {/* Desktop Requests View: Data Table (>= md) */}
          <div className="hidden md:block bg-[#111622] border border-[#1E2536] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B0E17] text-slate-400 text-[11px] uppercase tracking-wider border-b border-[#1E2536]">
                  <tr>
                    <th className="py-3 px-4">รหัสคำขอ</th>
                    <th className="py-3 px-4">ร้านค้า & Store ID</th>
                    <th className="py-3 px-4">Store Key (CD-Key)</th>
                    <th className="py-3 px-4">ผู้ดูแล & เบอร์ติดต่อ</th>
                    <th className="py-3 px-4">เหตุผลในการขอรีเซ็ต</th>
                    <th className="py-3 px-4">เวลาที่แจ้ง</th>
                    <th className="py-3 px-4">สถานะ</th>
                    <th className="py-3 px-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2536] text-slate-200">
                  {adminResetRequests
                    .filter((req) => (adminResetFilter === 'all' ? true : req.status === adminResetFilter))
                    .map((req) => (
                      <tr key={req.id} className="hover:bg-[#151C2C] transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-purple-400">
                          {req.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{req.storeName}</div>
                          <div className="text-[10px] text-amber-400 font-mono">{req.storeId}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                          {req.ownerKey}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-white">{req.adminUser || 'admin'}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{req.contactPhone}</div>
                          {req.adminEmail && (
                            <div className="text-[10px] text-slate-500">{req.adminEmail}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs truncate text-slate-400">
                          {req.reason}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">
                          {new Date(req.createdAt).toLocaleString('th-TH', {
                            dateStyle: 'short',
                            timeStyle: 'short'
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          {req.status === 'pending' ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                              รอดำเนินการ
                            </span>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                                อนุมัติแล้ว
                              </span>
                              {req.assignedPass && (
                                <div className="text-[10px] text-slate-400 font-mono">
                                  รหัสใหม่: <strong className="text-white">{req.assignedPass}</strong>
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1.5">
                          {req.status === 'pending' ? (
                            <button
                              type="button"
                              onClick={() => {
                                sound.tap();
                                setResolvingAdminReq(req);
                                setAssignedAdminPass('admin1234');
                              }}
                              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl active-press transition-colors shadow-xs cursor-pointer"
                            >
                              อนุมัติ & ตั้งรหัสใหม่
                            </button>
                          ) : (
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyResolvedInfo(req)}
                                className="px-2.5 py-1 bg-[#1E2536] hover:bg-[#252E42] text-amber-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                title="คัดลอกรหัสใหม่เพื่อส่งให้ร้านค้า"
                              >
                                {copiedResetPack === req.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                <span>{copiedResetPack === req.id ? 'คัดลอกแล้ว' : 'แชร์รหัสใหม่'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sound.tap();
                                  setResolvingAdminReq(req);
                                  setAssignedAdminPass(req.assignedPass || 'admin1234');
                                }}
                                className="px-2.5 py-1 border border-[#2D384E] hover:border-purple-500 text-slate-400 hover:text-white rounded-lg text-xs cursor-pointer"
                              >
                                เปลี่ยนรหัส
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  {adminResetRequests.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500">
                        ไม่มีคำขอรีเซ็ตรหัสผ่านแอดมินในระบบ
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= 5. MODAL: MOBILE STORE SELECTOR (Smooth Drawer for Phones) ================= */}
      {isMobileStorePickerOpen && (
        <div
          onClick={() => setIsMobileStorePickerOpen(false)}
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121622] border-t border-[#2A344A] rounded-t-3xl max-h-[85vh] flex flex-col overflow-hidden text-xs text-white shadow-2xl animate-in slide-in-from-bottom duration-200"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-[#1E2536] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-sm text-white">เลือกร้านค้าที่ต้องการจัดการ</h3>
                <span className="text-[10px] font-mono text-slate-400">({stores.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileStorePickerOpen(false)}
                className="w-7 h-7 rounded-lg bg-[#181D2C] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Search & Add Store */}
            <div className="p-3 border-b border-[#1E2536] flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อร้าน, ID..."
                  className="w-full bg-[#181D2C] border border-[#2B354C] rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setIsMobileStorePickerOpen(false);
                  setNewStoreId(`STORE-${Math.floor(1000 + Math.random() * 9000)}`);
                  setNewOwnerKey(generateWindowsCdKey());
                  setIsAddStoreOpen(true);
                }}
                className="px-3 py-2 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 active-press cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>สร้างร้าน</span>
              </button>
            </div>

            {/* Scrollable Store List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredStores.map((st) => {
                const isSelected = st.storeId === selectedStore?.storeId;
                const isExpired = new Date(st.expiry).getTime() < Date.now();
                return (
                  <div
                    key={st.storeId}
                    onClick={() => {
                      sound.tap();
                      setSelectedStoreId(st.storeId);
                      setIsMobileStorePickerOpen(false);
                    }}
                    className={`p-3 rounded-2xl border transition-all active-press cursor-pointer ${
                      isSelected
                        ? 'bg-[#182133] border-amber-500 shadow-md shadow-amber-500/10'
                        : 'bg-[#181D2C] border-[#253249]'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[10px] text-amber-400 font-bold">{st.storeId}</span>
                          {st.edition === 'lite' || !!st.spreadsheetId ? (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-0.5">
                              <Database className="w-2.5 h-2.5 text-emerald-400" />
                              <span>Lite</span>
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5 text-purple-400" />
                              <span>Pro</span>
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-sm text-white truncate mt-0.5">{st.storeName}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{st.contactPerson || '-'}</p>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isExpired
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {isExpired ? 'หมดอายุ' : 'ACTIVE'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= 6. MODAL: RESOLVE STORE ADMIN RESET ================= */}
      {resolvingAdminReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-md p-5 sm:p-6 space-y-4 text-xs text-white shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#1E2536] pb-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-400" />
                <span>อนุมัติ & ตั้งรหัสผ่าน Admin ร้านใหม่</span>
              </h3>
              <button
                type="button"
                onClick={() => setResolvingAdminReq(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#181D2C] border border-[#252E42] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">ชื่อร้านค้า:</span>
                <span className="font-bold text-white">{resolvingAdminReq.storeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Store ID:</span>
                <span className="font-mono text-amber-400">{resolvingAdminReq.storeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Admin Username:</span>
                <span className="font-mono text-white">{resolvingAdminReq.adminUser || 'admin'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">เบอร์ติดต่อ:</span>
                <span className="font-mono text-slate-200">{resolvingAdminReq.contactPhone}</span>
              </div>
              <div className="pt-1.5 border-t border-[#252E42] text-[11px] text-slate-400">
                เหตุผล: {resolvingAdminReq.reason}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold block">
                ระบุรหัสผ่าน Admin ใหม่สำหรับร้านนี้ *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={assignedAdminPass}
                  onChange={(e) => setAssignedAdminPass(e.target.value)}
                  placeholder="admin1234"
                  className="flex-1 bg-[#181D2C] border border-[#2B354C] rounded-xl px-3 py-2 text-sm font-mono font-bold text-amber-400 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    setAssignedAdminPass(`pass${Math.floor(1000 + Math.random() * 9000)}`);
                  }}
                  className="px-3 py-2 bg-[#252E42] hover:bg-[#2F3B54] text-white rounded-xl text-xs font-semibold cursor-pointer active-press"
                >
                  สุ่มรหัส
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                * รหัสผ่านใหม่นี้จะถูกบันทึกเข้าสู่ฐานข้อมูลร้านค้า และเจ้าของร้านสามารถเข้าสู่ระบบด้วยรหัสนี้ได้ทันที
              </p>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#1E2536]">
              <button
                type="button"
                onClick={() => setResolvingAdminReq(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#252E42] text-slate-400 hover:text-white text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleResolveAdminPassword}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl active-press shadow-md cursor-pointer"
              >
                บันทึก & อนุมัติรหัสใหม่
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 7. MODAL: CREATE CLIENT STORE ================= */}
      {isAddStoreOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl max-sm:rounded-b-none max-sm:fixed max-sm:bottom-0 max-sm:inset-x-0 max-sm:max-h-[92dvh] w-full max-w-lg p-5 sm:p-6 space-y-4 text-xs text-white shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Mobile Drag Indicator Handle */}
            <div className="sm:hidden w-10 h-1 bg-slate-600/70 rounded-full mx-auto -mt-1 mb-2" />

            <div className="flex justify-between items-center border-b border-[#1E2536] pb-3">
              <div>
                <h3 className="font-bold text-base text-white">สร้างร้านค้าใหม่ (สำหรับนำไปขาย / เปิดสิทธิ์)</h3>
                <p className="text-[11px] text-slate-400">เลือกรุ่นระบบฐานข้อมูล และสร้าง Windows CD-Key 25 หลัก</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddStoreOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer rounded-lg hover:bg-[#1E2536]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Visual Edition Selector: Lite vs Pro (Different Databases) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                  <span>เลือกรุ่นระบบ & ฐานข้อมูลที่ใช้งาน *</span>
                </span>
                <span className="text-[10px] text-amber-400 font-normal">เพราะคนละฐานข้อมูลกัน</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Option 1: Lite (Google Sheets) */}
                <div
                  onClick={() => {
                    sound.tap();
                    setNewStoreEdition('lite');
                  }}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all active:scale-[0.98] ${
                    newStoreEdition === 'lite'
                      ? 'bg-emerald-950/40 border-emerald-500 shadow-md shadow-emerald-500/15'
                      : 'bg-[#181D2C] border-[#252E42] hover:border-emerald-500/50 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 font-bold text-xs text-emerald-400">
                      <Database className="w-3.5 h-3.5" />
                      <span>IAM POS Lite</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono">
                      Google Sheets
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-emerald-300 font-semibold truncate">
                    imposlite.web.app
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5 leading-snug">
                    ฐานข้อมูล Google Sheets + Drive แยก 1 ร้าน 1 ชีต รองรับการทำงานออฟไลน์ ชงเอง สบายใจ
                  </p>
                </div>

                {/* Option 2: Pro (Supabase Cloud Master DB) */}
                <div
                  onClick={() => {
                    sound.tap();
                    setNewStoreEdition('full');
                  }}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all active:scale-[0.98] ${
                    newStoreEdition === 'full'
                      ? 'bg-purple-950/40 border-purple-500 shadow-md shadow-purple-500/15'
                      : 'bg-[#181D2C] border-[#252E42] hover:border-purple-500/50 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 font-bold text-xs text-purple-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>IAM POS Pro</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono">
                      Cloud Master DB
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-purple-300 font-semibold truncate">
                    iampos.web.app/
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5 leading-snug">
                    ฐานข้อมูล Supabase Cloud ศูนย์กลาง Realtime สาขาเยอะ แคชเชียร์เต็มรูปแบบ สต็อกละเอียด
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">ชื่อร้านค้าของลูกค้า *</label>
              <input
                type="text"
                value={newStoreName}
                onChange={(e) => {
                  setNewStoreName(e.target.value);
                  if (!newStoreSlug) {
                    setNewStoreSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''));
                  }
                }}
                placeholder="เช่น ร้านชานมคุณบีม สาขาหลัก"
                className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">
                Custom URL Slug สำหรับจอลูกค้า (เช่น neonboba, cha-siam)
              </label>
              <div className="flex items-center gap-1.5 bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-1.5 focus-within:border-sky-400">
                <span className="text-slate-500 font-mono text-xs">
                  {newStoreEdition === 'lite' ? 'imposlite.web.app/?store=' : 'iampos.web.app/?store='}
                </span>
                <input
                  type="text"
                  value={newStoreSlug}
                  onChange={(e) => setNewStoreSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                  placeholder="my-shop"
                  className="bg-transparent border-none text-sky-400 font-mono font-bold flex-1 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">ชื่อผู้ติดต่อ / เจ้าของร้าน</label>
              <input
                type="text"
                value={newContact}
                onChange={(e) => setNewContact(e.target.value)}
                placeholder="เช่น คุณบีม (081-xxx-xxxx)"
                className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">ระยะเวลาลิขสิทธิ์</label>
                <select
                  value={newExpiryYears}
                  onChange={(e) => setNewExpiryYears(e.target.value)}
                  className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value={1}>1 ปี</option>
                  <option value={2}>2 ปี</option>
                  <option value={5}>5 ปี</option>
                  <option value={10}>ตลอดชีพ (10 ปี)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">โควต้าอุปกรณ์สูงสุด</label>
                <input
                  type="number"
                  value={newMaxDevices}
                  onChange={(e) => setNewMaxDevices(e.target.value)}
                  className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Admin Username</label>
                <input
                  type="text"
                  value={newAdminUser}
                  onChange={(e) => setNewAdminUser(e.target.value)}
                  placeholder="admin"
                  className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Admin Password</label>
                <input
                  type="text"
                  value={newAdminPass}
                  onChange={(e) => setNewAdminPass(e.target.value)}
                  placeholder="admin1234"
                  className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className={`p-3 rounded-2xl border transition-colors ${
              newStoreEdition === 'lite'
                ? 'bg-emerald-950/20 border-emerald-500/40'
                : 'bg-[#181D2C] border-[#252E42]'
            }`}>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Google Sheets ID หรือ URL ของร้าน</span>
                </label>
                {newStoreEdition === 'lite' && (
                  <span className="text-[10px] text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full">
                    แนะนำสำหรับ Lite
                  </span>
                )}
              </div>
              <input
                type="text"
                value={newSpreadsheetId}
                onChange={(e) => setNewSpreadsheetId(e.target.value)}
                placeholder="เช่น 1A2b3C4d... หรือวาง URL เต็มของชีต"
                className="w-full bg-[#0E121C] border border-[#252E42] rounded-xl px-3 py-2 text-emerald-400 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                หากลูกค้ารายนี้มี Google Sheets ของตัวเอง ให้นำ ID มาใส่ที่นี่ เพื่อให้ระบบ POS ของร้านนี้ซิงค์ลงชีตดังกล่าวแยกกันอย่างเด็ดขาด
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-400">Store License Key (Windows CD-Key 25 หลัก)</label>
                <button
                  type="button"
                  onClick={() => setNewOwnerKey(generateWindowsCdKey())}
                  className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> สุ่มคีย์ใหม่
                </button>
              </div>
              <input
                type="text"
                value={newOwnerKey}
                onChange={(e) => setNewOwnerKey(e.target.value.toUpperCase())}
                className="w-full bg-[#0E121C] border border-[#252E42] rounded-xl px-3 py-2.5 font-mono text-amber-400 font-bold text-xs select-all focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                🔒 รูปแบบ Windows CD-Key: 25 ตัวอักษร แบ่งกลุ่ม 5-5-5-5-5 คาดเดายากและไม่มีตัวอักษรสับสน
              </p>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#1E2536]">
              <button
                type="button"
                onClick={() => setIsAddStoreOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#252E42] text-slate-400 hover:text-white font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleCreateStore}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl active-press cursor-pointer shadow-md"
              >
                บันทึกสร้างร้านค้า
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 8. MODAL: ADD BRANCH ================= */}
      {isAddBranchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-md p-5 sm:p-6 space-y-4 text-xs text-white shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#1E2536] pb-3">
              <div>
                <h3 className="font-bold text-base text-white">เพิ่มสาขาใหม่ให้กับร้าน {selectedStore?.storeName}</h3>
                <p className="text-[11px] text-slate-400">สร้าง Branch Key 25 หลักเพื่อใช้ปลดล็อคสาขาในระบบ POS</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddBranchOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">ชื่อสาขาใหม่ *</label>
              <input
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                placeholder="เช่น สาขา 2 เซ็นทรัลเวิลด์"
                className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-400">Branch License Key</label>
                <button
                  type="button"
                  onClick={() => setNewBranchKey(generateWindowsCdKey())}
                  className="text-[10px] text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> สุ่มคีย์ใหม่
                </button>
              </div>
              <input
                type="text"
                value={newBranchKey}
                onChange={(e) => setNewBranchKey(e.target.value.toUpperCase())}
                className="w-full bg-[#0E121C] border border-[#252E42] rounded-xl px-3 py-2 font-mono text-amber-400 font-bold text-xs select-all focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#1E2536]">
              <button
                type="button"
                onClick={() => setIsAddBranchOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#252E42] text-slate-400 hover:text-white font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleAddBranchToStore}
                className="flex-1 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl active-press cursor-pointer shadow-md"
              >
                เพิ่มสาขา
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 9. MODAL: ADD DEVICE ID ================= */}
      {isAddDeviceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-md p-5 sm:p-6 space-y-4 text-xs text-white shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#1E2536] pb-3">
              <div>
                <h3 className="font-bold text-base text-white">เพิ่มรหัสเครื่อง (Device ID) ให้ร้านนี้</h3>
                <p className="text-[11px] text-slate-400">กรอก Device ID เพื่อทำการอนุมัติสิทธิ์ใช้งาน</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDeviceOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">รหัส Device ID ของลูกค้า *</label>
              <input
                type="text"
                value={manualDevId}
                onChange={(e) => setManualDevId(e.target.value.toUpperCase())}
                placeholder="เช่น DEV-BKK-1049"
                className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 font-mono text-white uppercase focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">ชื่อเรียกอุปกรณ์</label>
              <input
                type="text"
                value={manualDevName}
                onChange={(e) => setManualDevName(e.target.value)}
                placeholder="เช่น แท็บเล็ตเคาน์เตอร์ 2"
                className="w-full bg-[#181D2C] border border-[#252E42] rounded-xl px-3 py-2 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#1E2536]">
              <button
                type="button"
                onClick={() => setIsAddDeviceOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#252E42] text-slate-400 hover:text-white font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleAddDeviceToStore}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl active-press cursor-pointer shadow-md"
              >
                อนุมัติเครื่องนี้
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 10. MODAL: QR CODE STANDEE PREVIEW ================= */}
      {qrModalStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl w-full max-w-sm p-6 text-center space-y-4 shadow-2xl relative text-xs text-white">
            <button
              type="button"
              onClick={() => setQrModalStore(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                QR CODE สั่งเครื่องดื่มตั้งโต๊ะ
              </span>
              <h3 className="font-black text-lg text-white mt-2">{qrModalStore.storeName}</h3>
              <p className="text-xs text-slate-400">สแกนสั่งจากมือถือ ระบบจะเปิดจอลูกค้าของร้านนี้ทันที</p>
            </div>

            {/* Simulated QR Code Graphic */}
            <div className="bg-white p-5 rounded-2xl mx-auto inline-block shadow-lg border border-slate-200">
              <div className="w-44 h-44 bg-slate-900 rounded-xl flex flex-col items-center justify-center p-3 text-white relative">
                <QrCode className="w-32 h-32 text-white" />
                <span className="text-[10px] font-mono font-bold text-amber-400 tracking-wider mt-1">
                  iampos.web.app
                </span>
              </div>
            </div>

            <div className="bg-[#0B0E17] border border-[#1E2536] p-2.5 rounded-xl text-center">
              <span className="text-[11px] text-slate-400 block">URL ประจำร้าน:</span>
              <span className="font-mono text-xs text-sky-400 font-bold break-all">
                {generateCustomerStoreUrl(qrModalStore)}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => copyCustomerUrl(qrModalStore)}
                className="flex-1 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active-press cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{copiedUrl ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-[#1E293B] hover:bg-[#334155] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active-press cursor-pointer"
              >
                <span>พิมพ์ป้ายตั้งโต๊ะ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 10.5 MOBILE BOTTOM NAVIGATION DOCK (Native App Feel - < lg) ================= */}
      <nav className="lg:hidden shrink-0 bg-[#0C101A]/95 backdrop-blur-md border-t border-[#1E2536] px-2 py-1.5 flex items-center justify-around z-30 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            setHubTab('stores');
          }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer active:scale-95 min-w-[64px] min-h-[44px] ${
            hubTab === 'stores' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Store className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">ร้านค้า</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.tap();
            setNewStoreId(`STORE-${Math.floor(1000 + Math.random() * 9000)}`);
            setNewOwnerKey(generateWindowsCdKey());
            setIsAddStoreOpen(true);
          }}
          className="flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/25 transition-all cursor-pointer active:scale-95 min-w-[68px] min-h-[44px] -mt-4 border-2 border-[#07090E]"
          title="สร้างร้านค้าใหม่"
        >
          <Plus className="w-5 h-5" />
          <span className="text-[10px]">เพิ่มร้าน</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.tap();
            setHubTab('admin_resets');
          }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer active:scale-95 min-w-[64px] min-h-[44px] relative ${
            hubTab === 'admin_resets' ? 'text-purple-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <div className="relative">
            <Key className="w-5 h-5 mb-0.5" />
            {pendingAdminResetsCount > 0 && (
              <span className="absolute -top-1 -right-2.5 px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-bold animate-pulse">
                {pendingAdminResetsCount}
              </span>
            )}
          </div>
          <span className="text-[10px]">รีเซ็ตรหัส</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.tap();
            setIsSecurityModalOpen(true);
          }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer active:scale-95 min-w-[64px] min-h-[44px] ${
            isSecurityModalOpen ? 'text-sky-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">ความปลอดภัย</span>
        </button>
      </nav>

      {/* ================= 10.6 SECURITY & DEVICE LOCKOUT CENTER MODAL ================= */}
      {isSecurityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="bg-[#121622] border border-[#2A344A] rounded-3xl max-sm:rounded-b-none max-sm:fixed max-sm:bottom-0 max-sm:inset-x-0 max-sm:max-h-[92dvh] w-full max-w-md p-5 sm:p-6 space-y-4 text-xs text-white shadow-2xl overflow-y-auto">
            {/* Mobile Drag Indicator Handle */}
            <div className="sm:hidden w-10 h-1 bg-slate-600/70 rounded-full mx-auto -mt-1 mb-2" />

            <div className="flex justify-between items-center border-b border-[#1E2536] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-base text-white">ศูนย์ความปลอดภัย & ตรวจสอบอุปกรณ์</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSecurityModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#1E2536]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lockout Policy Badge */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-950/40 to-slate-900 border border-purple-500/30 space-y-1.5">
              <div className="flex items-center justify-between font-bold text-purple-300">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-purple-400" />
                  <span>นโยบายความปลอดภัย 24-Hour Lockout</span>
                </span>
                <span className="text-[10px] bg-purple-500/20 text-purple-200 px-2 py-0.5 rounded-full font-mono font-bold">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                หากมีการกรอกรหัสผ่าน Master Admin ผิดเกิน <strong>5 ครั้งต่อเนื่อง</strong> ระบบจะสั่งระงับ Device ID / MAC ID นั้นทันที 24 ชั่วโมง และส่งอีเมลเตือนภัยไปยัง <strong className="text-amber-400">{adminEmail || 'gzcript@gmail.com'}</strong>
              </p>
            </div>

            {/* Device Info */}
            <div className="bg-[#181D2C] border border-[#252E42] rounded-2xl p-3.5 space-y-2">
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                  <span>Device Security Fingerprint (เครื่องนี้):</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    navigator.clipboard.writeText(getDeviceSecurityFingerprint());
                    setModernDialog({
                      type: 'alert',
                      title: 'คัดลอกสำเร็จ',
                      message: 'คัดลอก Device Fingerprint เรียบร้อยแล้ว',
                      confirmText: 'ตกลง',
                      onConfirm: () => setModernDialog(null)
                    });
                  }}
                  className="text-amber-400 hover:text-amber-300 font-bold text-[10px] flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>คัดลอก</span>
                </button>
              </div>
              <div className="font-mono text-amber-400 font-bold select-all break-all text-xs bg-[#0E121C] p-2 rounded-xl border border-[#252E42]">
                {getDeviceSecurityFingerprint()}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-3 bg-[#181D2C] border border-[#252E42] rounded-xl">
                <span className="text-[10px] text-slate-400 block">ร้านค้าที่ดูแล</span>
                <span className="font-mono font-bold text-white text-base">{stores.length} ร้าน</span>
              </div>
              <div className="p-3 bg-[#181D2C] border border-[#252E42] rounded-xl">
                <span className="text-[10px] text-slate-400 block">อุปกรณ์ที่ลงทะเบียน</span>
                <span className="font-mono font-bold text-amber-400 text-base">{totalAllocatedDevices} เครื่อง</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsSecurityModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-white text-xs active:scale-[0.98] transition-all cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}

      {/* ================= 11. PWA INSTALL AS APP MODAL ================= */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        appName="LICENSAPP"
        appIcon="https://i.ibb.co/VWBD229r/Gemini-Scbj-YI7tlp-removebg-preview.png"
        platform={platform}
        onNativeInstall={triggerInstall}
        hasNativePrompt={Boolean(deferredPrompt)}
        isInstalled={isInstalled}
      />

      {/* ================= 12. GENERIC MODERN DIALOG ================= */}
      {modernDialog && (
        <ModernModalDialog
          isOpen={true}
          type={modernDialog.type || 'confirm'}
          title={modernDialog.title}
          message={modernDialog.message}
          confirmText={modernDialog.confirmText || 'ตกลง'}
          cancelText={modernDialog.cancelText || 'ยกเลิก'}
          onConfirm={modernDialog.onConfirm}
          onCancel={modernDialog.onCancel || (() => setModernDialog(null))}
        />
      )}
    </div>
  );
}
