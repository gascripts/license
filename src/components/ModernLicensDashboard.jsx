import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Store,
  GitBranch,
  Laptop,
  Globe,
  Share2,
  Plus,
  Trash2,
  Edit,
  Save,
  CheckCircle,
  Copy,
  ExternalLink,
  Search,
  Filter,
  Lock,
  Unlock,
  KeyRound,
  RefreshCw,
  LogOut,
  Mail,
  Smartphone,
  ChevronDown,
  ChevronRight,
  Database,
  Layers,
  Sparkles,
  Info,
  Bell,
  Send,
  AlertTriangle,
  Radio,
  Building2,
  Wrench,
  Coffee,
  Check,
  X,
  Clock,
  Code2,
  FileCode,
  UserCheck,
  ArrowRight,
  Zap,
  LayoutGrid,
  List,
  SlidersHorizontal,
  HelpCircle
} from 'lucide-react';
import { generateWindowsCdKey } from '../utils/cdkey';
import { generateDeviceLicenseKey, getDeviceSecurityLogs, recordDeviceConflictAttempt } from '../services/deviceSecurityService';
import {
  fetchStoresFromMaster,
  syncStoreToMaster,
  deleteStoreFromMaster,
  fetchCentralSocialConfigFromMaster,
  saveCentralSocialConfigToMaster,
  supabaseMaster
} from '../services/supabaseMaster';
import {
  DEFAULT_RESALE_STORES,
  DEMO_PRO_STORE_KEY,
  DEMO_LITE_STORE_KEY,
  DEMO_HOTEL_STORE_KEY,
  DEMO_GARAGE_STORE_KEY,
  DEMO_GAS_STORE_KEY
} from '../data/resale';
import {
  PLATFORM_OPTIONS,
  INITIAL_DOMAIN_GROUPS,
  getStoredDomainGroups,
  saveStoredDomainGroups,
  getStoredStoreMessages,
  saveStoredStoreMessages,
  MASTER_STORES_STORAGE_KEY
} from '../data/domainPlatforms';
import {
  getStoredTrialApplications,
  saveStoredTrialApplications,
  convertTrialToProduction,
  submitTrialApplication
} from '../services/trialRegistrationService';
import { generateIntegrationSnippet } from '../utils/codeGenerator';

export function ModernLicensDashboard({ session, onLogout }) {
  // Navigation Tabs: 'stores' | 'trials' | 'domains' | 'messages' | 'social' | 'security'
  const [activeTab, setActiveTabState] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      const urlTab = p.get('tab');
      if (urlTab && ['stores', 'trials', 'domains', 'messages', 'social', 'security'].includes(urlTab)) {
        return urlTab;
      }
      try {
        const savedTab = sessionStorage.getItem('licenseapp_active_tab');
        if (savedTab && ['stores', 'trials', 'domains', 'messages', 'social', 'security'].includes(savedTab)) {
          return savedTab;
        }
      } catch {}
    }
    return 'stores';
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem('licenseapp_active_tab', tab);
      if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
        const p = new URLSearchParams(window.location.search);
        if (tab === 'stores') {
          p.delete('tab');
        } else {
          p.set('tab', tab);
        }
        const newUrl = `${window.location.pathname}${p.toString() ? `?${p.toString()}` : ''}`;
        window.history.replaceState({}, '', newUrl);
      }
    } catch {}
  };
  const [stores, setStores] = useState([]);
  const [trialApps, setTrialApps] = useState(() => getStoredTrialApplications());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState('all'); // 'all' | 'imposlite' | 'iampos' | 'hotelth' | 'garageth' | 'gas' | 'demo'

  // Modals state
  const [editingStore, setEditingStore] = useState(null);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  // Custom System Confirm Modal
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'ยืนยัน',
    cancelText: 'ยกเลิก',
    variant: 'danger',
    onConfirm: null
  });

  // Custom Prompt / Input Modal
  const [promptDialog, setPromptDialog] = useState({
    isOpen: false,
    title: '',
    label: '',
    placeholder: '',
    value: '',
    onConfirm: null
  });

  // Custom System Toast Notification
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // Store Display Mode (Cards / Table / Compact List) & Detail Expansion
  const [storeViewMode, setStoreViewMode] = useState(() => {
    try {
      return localStorage.getItem('licensapp_store_view_mode') || 'cards';
    } catch {
      return 'cards';
    }
  });
  // Store detail drawer/modal — the list stays compact; full details open here.
  const [detailStoreId, setDetailStoreId] = useState(null);
  const detailStore = stores.find((s) => s.storeId === detailStoreId) || null;

  useEffect(() => {
    if (!detailStoreId) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setDetailStoreId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailStoreId]);

  const handleSelectViewMode = (mode) => {
    setStoreViewMode(mode);
    try {
      localStorage.setItem('licensapp_store_view_mode', mode);
    } catch {}
  };

  // Domain Groups State & Code Generator Modal
  const [domainGroups, setDomainGroups] = useState(() => getStoredDomainGroups());
  const [newDomainModal, setNewDomainModal] = useState(false);
  const [codeGenModal, setCodeGenModal] = useState({
    isOpen: false,
    group: null,
    language: 'javascript'
  });
  const [editingDomain, setEditingDomain] = useState({
    name: '',
    platform: 'custom_web',
    primaryDomain: '',
    aliases: '',
    apiKey: '',
    note: ''
  });

  // Store Messages State
  const [storeMessages, setStoreMessages] = useState(() => getStoredStoreMessages());
  const [newMessageModal, setNewMessageModal] = useState(false);
  const [messageForm, setMessageForm] = useState({
    targetStoreId: 'ALL',
    targetDomain: 'ALL',
    title: '',
    content: '',
    priority: 'info'
  });

  // Central Social Login State
  const [socialConfig, setSocialConfig] = useState({
    pro: {
      domain: 'https://iampos.web.app',
      lineLiffId: '',
      lineChannelId: '',
      googleClientId: '',
      facebookAppId: '',
      smsOtpSenderName: 'IAMPOS'
    },
    lite: {
      domain: 'https://imposlite.web.app',
      lineLiffId: '',
      lineChannelId: '',
      googleClientId: '',
      facebookAppId: '',
      smsOtpSenderName: 'IAMPOS'
    },
    hotelth: {
      domain: 'https://hotelth.web.app',
      lineLiffId: '',
      lineChannelId: '',
      googleClientId: '',
      facebookAppId: '',
      smsOtpSenderName: 'HOTELTH'
    },
    garageth: {
      domain: 'https://garageth.web.app',
      lineLiffId: '',
      lineChannelId: '',
      googleClientId: '',
      facebookAppId: '',
      smsOtpSenderName: 'GARAGE'
    },
    gas: {
      domain: 'https://script.google.com',
      lineLiffId: '',
      lineChannelId: '',
      googleClientId: '',
      facebookAppId: '',
      smsOtpSenderName: ''
    },
    custom: {
      domain: '',
      lineLiffId: '',
      lineChannelId: '',
      googleClientId: '',
      facebookAppId: '',
      smsOtpSenderName: ''
    }
  });
  const [socialPlatformTab, setSocialPlatformTab] = useState('lite');
  const [deviceSecurityLogs, setDeviceSecurityLogs] = useState(() => getDeviceSecurityLogs());
  const [deviceModal, setDeviceModal] = useState({ isOpen: false, store: null, branchId: '', name: '', role: 'cashier' });
  const [branchModal, setBranchModal] = useState({ isOpen: false, store: null, name: '', maxDevices: 3, spreadsheetId: '' });
  const [savingSocial, setSavingSocial] = useState(false);


  // Realtime Supabase Subscription for instantaneous Device & Store synchronization
  useEffect(() => {
    loadStoresAndConfig();

    if (supabaseMaster) {
      const channel = supabaseMaster
        .channel('licensapp_realtime_sync')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'authorized_devices' },
          () => {
            console.log('[Realtime] New device registered or updated, reloading stores...');
            loadStoresAndConfig();
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'store_licenses' },
          () => {
            console.log('[Realtime] Store licenses updated, reloading...');
            loadStoresAndConfig();
          }
        )
        .subscribe();

      // Fallback Polling every 5 seconds to ensure instantaneous visibility
      const pollTimer = setInterval(() => {
        loadStoresAndConfig();
      }, 5000);

      return () => {
        supabaseMaster.removeChannel(channel);
        clearInterval(pollTimer);
      };
    }
  }, []);
    

  const loadStoresAndConfig = async () => {
    setLoading(true);
    try {
      const remoteStores = await fetchStoresFromMaster();
      if (remoteStores && remoteStores.length > 0) {
        setStores(remoteStores);
        localStorage.setItem(MASTER_STORES_STORAGE_KEY, JSON.stringify(remoteStores));
      } else {
        const local = localStorage.getItem(MASTER_STORES_STORAGE_KEY);
        if (local) {
          setStores(JSON.parse(local));
        } else {
          setStores(DEFAULT_RESALE_STORES);
        }
      }

      const remoteSocial = await fetchCentralSocialConfigFromMaster();
      if (remoteSocial) {
        setSocialConfig((prev) => ({
          pro: { ...prev.pro, ...(remoteSocial.pro || {}) },
          lite: { ...prev.lite, ...(remoteSocial.lite || {}) },
          hotelth: { ...prev.hotelth, ...(remoteSocial.hotelth || {}) },
          garageth: { ...prev.garageth, ...(remoteSocial.garageth || {}) },
          gas: { ...prev.gas, ...(remoteSocial.gas || {}) },
          custom: { ...prev.custom, ...(remoteSocial.custom || {}) }
        }));
      }
    } catch (err) {
      console.error(err);
      showToast('ดึงข้อมูลจาก Master DB ขัดข้อง กำลังใช้ Local Registry', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, id, label = 'คัดลอกเรียบร้อย') => {
    if (!text) {
      showToast('ไม่มีข้อมูลสำหรับคัดลอก', 'warning');
      return;
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
          setCopiedKey(id);
          showToast(label, 'success');
          setTimeout(() => setCopiedKey(null), 2000);
        }).catch(() => {
          fallbackCopyText(text, id, label);
        });
      } else {
        fallbackCopyText(text, id, label);
      }
    } catch {
      fallbackCopyText(text, id, label);
    }
  };

  const fallbackCopyText = (text, id, label) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) {
        setCopiedKey(id);
        showToast(label, 'success');
        setTimeout(() => setCopiedKey(null), 2000);
      } else {
        prompt('คัดลอกข้อความด้านล่างนี้ด้วยตนเอง:', text);
      }
    } catch {
      prompt('คัดลอกข้อความด้านล่างนี้ด้วยตนเอง:', text);
    }
  };

  // Helper to determine store platform/domain
  const getStorePlatform = (store) => {
    if (store.platform) return store.platform;
    if (store.storeId?.includes('LITE') || store.edition === 'lite') return 'imposlite';
    if (store.storeId?.includes('HOTEL') || store.edition === 'hotel') return 'hotelth';
    if (store.storeId?.includes('GARAGE') || store.edition === 'garage') return 'garageth';
    if (store.spreadsheetId && !store.edition) return 'gas';
    return 'iampos';
  };

  // --- STORE ACTIONS ---
  const handleAddNewStore = () => {
    const newStoreId = `STORE-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStore = {
      storeId: newStoreId,
      storeSlug: `store-${Math.random().toString(36).substring(2, 6)}`,
      storeName: 'ร้านค้าใหม่ (รอตั้งชื่อ)',
      ownerKey: generateWindowsCdKey(),
      adminUser: 'owner',
      adminPass: '12345678',
      adminEmail: '',
      contactPerson: '',
      phone: '',
      platform: 'imposlite',
      edition: 'lite',
      spreadsheetId: '',
      gasWebhookUrl: '',
      maxDevices: 3,
      isDemoStore: false,
      expiry: '2028-12-31T23:59:59Z',
      branches: [
        {
          id: 'br-01',
          code: 'BR-01',
          name: 'สาขา 1 (สาขาหลัก)',
          branchKey: generateWindowsCdKey(),
          manager: '',
          phone: '',
          spreadsheetId: '',
          isUnlocked: true
        }
      ],
      authorizedDevices: []
    };
    setEditingStore(newStore);
    setIsStoreModalOpen(true);
  };

  const handleSaveStore = async () => {
    if (!editingStore) return;
    if (!editingStore.storeName?.trim()) {
      showToast('กรุณาระบุชื่อร้านค้า', 'warning');
      return;
    }

    const updated = stores.some((s) => s.storeId === editingStore.storeId)
      ? stores.map((s) => (s.storeId === editingStore.storeId ? editingStore : s))
      : [editingStore, ...stores];

    setStores(updated);
    localStorage.setItem(MASTER_STORES_STORAGE_KEY, JSON.stringify(updated));

    await syncStoreToMaster(editingStore);
    showToast(`บันทึกข้อมูลร้าน ${editingStore.storeName} สำเร็จ`, 'success');
    setIsStoreModalOpen(false);
    setEditingStore(null);
  };

  const handleDeleteStore = (store) => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันการลบร้านค้า',
      message: `คุณแน่ใจหรือไม่ว่าต้องการลบร้าน "${store.storeName}" (${store.storeId})? ข้อมูลลิขสิทธิ์ สาขา และอุปกรณ์ทั้งหมดจะถูกลบถาวร`,
      confirmText: 'ลบร้านค้า',
      cancelText: 'ยกเลิก',
      variant: 'danger',
      onConfirm: async () => {
        const updated = stores.filter((s) => s.storeId !== store.storeId);
        setStores(updated);
        localStorage.setItem(MASTER_STORES_STORAGE_KEY, JSON.stringify(updated));
        await deleteStoreFromMaster(store.storeId);
        showToast(`ลบร้านค้า ${store.storeName} เรียบร้อยแล้ว`, 'success');
      }
    });
  };

  // Convert Trial Application into Production Store
  const handleConvertTrial = (trialApp) => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันเปิดสิทธิ์จริง (1-Click Convert)',
      message: `ต้องการเปลี่ยนร้าน "${trialApp.storeName}" จาก Demo Trial เป็นร้านค้าใช้งานจริง ใช่หรือไม่? (ระบบจะใช้ Store Key เดิม และฐานข้อมูลเดิมต่อเนื่องทันที ไม่ต้องเซ็ตอัพใหม่)`,
      confirmText: 'อนุมัติเป็นร้านค้าจริง',
      cancelText: 'ยกเลิก',
      variant: 'info',
      onConfirm: async () => {
        const productionStore = convertTrialToProduction(trialApp);
        const updatedStores = [productionStore, ...stores];
        setStores(updatedStores);
        localStorage.setItem(MASTER_STORES_STORAGE_KEY, JSON.stringify(updatedStores));
        await syncStoreToMaster(productionStore);

        setTrialApps(getStoredTrialApplications());
        showToast(`เปิดสิทธิ์จริงให้ร้าน "${productionStore.storeName}" เรียบร้อยแล้ว!`, 'success');
        setActiveTab('stores');
      }
    });
  };


  // Branch-level Device Creation with unique Device Key
  const handleOpenAddBranchDeviceModal = (store, branchId) => {
    setDeviceModal({
      isOpen: true,
      store,
      branchId: branchId || store.branches?.[0]?.id || 'br-01',
      name: '',
      role: 'cashier'
    });
  };

  const handleSaveBranchDevice = () => {
    if (!deviceModal.name?.trim()) {
      showToast('กรุณาระบุชื่ออุปกรณ์', 'warning');
      return;
    }
    const store = deviceModal.store;
    if (!store) return;

    const newDevKey = generateDeviceLicenseKey('DVK');
    const newDevId = 'DEV-' + Math.random().toString(36).substring(2, 7).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
    const newDevice = {
      id: newDevId,
      name: deviceModal.name.trim(),
      deviceKey: newDevKey,
      role: deviceModal.role,
      isApproved: true,
      status: 'offline',
      boundAt: new Date().toISOString()
    };

    // Add device to branch
    const updatedBranches = (store.branches || []).map((br) => {
      if (br.id === deviceModal.branchId) {
        return { ...br, devices: [...(br.devices || []), newDevice] };
      }
      return br;
    });

    const updatedAuthorized = [...(store.authorizedDevices || []), newDevice];
    const updatedStore = { ...store, branches: updatedBranches, authorizedDevices: updatedAuthorized };

    setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
    syncStoreToMaster(updatedStore);
    showToast('ออก Device Key ให้ ' + newDevice.name + ' เรียบร้อยแล้ว', 'success');
    setDeviceModal({ isOpen: false, store: null, branchId: '', name: '', role: 'cashier' });
  };

  const handleDeleteBranchDevice = (store, branchId, device) => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันลบอุปกรณ์ประจำสาขา',
      message: 'ต้องการลบอุปกรณ์ ' + device.name + ' (' + device.deviceKey + ') ออกจากสาขานี้หรือไม่? เมื่อลบแล้วเครื่องนี้จะไม่สามารถเข้าใช้งานระบบได้',
      confirmText: 'ลบอุปกรณ์',
      cancelText: 'ยกเลิก',
      variant: 'danger',
      onConfirm: () => {
        const updatedBranches = (store.branches || []).map((br) => {
          if (br.id === branchId) {
            return { ...br, devices: (br.devices || []).filter((d) => d.id !== device.id) };
          }
          return br;
        });
        const updatedAuthorized = (store.authorizedDevices || []).filter((d) => d.id !== device.id);
        const updatedStore = { ...store, branches: updatedBranches, authorizedDevices: updatedAuthorized };
        setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
        syncStoreToMaster(updatedStore);
        showToast('ลบอุปกรณ์ ' + device.name + ' แล้ว', 'success');
      }
    });
  };

  const handleSimulateConflict = (store, branchId, device) => {
    const intruderId = 'DEV-UNKNOWN-' + Math.random().toString(36).substring(2, 6).toUpperCase() + '-PIRATE';
    const log = recordDeviceConflictAttempt({
      storeId: store.storeId,
      branchId,
      deviceKey: device.deviceKey,
      legitimateDeviceId: device.id,
      intruderDeviceId: intruderId,
      ip: '192.168.1.105',
      actionTaken: 'BLOCKED_INTRUDER_PRESERVED_ORIGINAL'
    });
    setDeviceSecurityLogs(getDeviceSecurityLogs());
    showToast('[Anti-Theft] ตรวจจับเครื่องแปลกหน้าพยายามใช้คีย์ ' + device.name + ' บล็อกทันทีแล้ว!', 'warning');
  };

  // Add Branch with Modal (Name, Device Quota, Spreadsheet)
  const handleOpenAddBranchModal = (store) => {
    const nextIdx = (store.branches?.length || 0) + 1;
    setBranchModal({
      isOpen: true,
      store,
      name: `สาขา ${nextIdx}`,
      maxDevices: 3,
      spreadsheetId: store.spreadsheetId || ''
    });
  };

  const handleSaveBranch = () => {
    if (!branchModal.name?.trim()) {
      showToast('กรุณาระบุชื่อสาขา', 'warning');
      return;
    }
    const store = branchModal.store;
    if (!store) return;

    const nextIdx = (store.branches?.length || 0) + 1;
    const newBranch = {
      id: `br-${String(nextIdx).padStart(2, '0')}`,
      code: `BR-${String(nextIdx).padStart(2, '0')}`,
      name: branchModal.name.trim(),
      maxDevices: parseInt(branchModal.maxDevices) || 3,
      branchKey: generateWindowsCdKey(),
      manager: '',
      phone: '',
      spreadsheetId: branchModal.spreadsheetId?.trim() || store.spreadsheetId || '',
      isUnlocked: true,
      devices: []
    };
    const updatedBranches = [...(store.branches || []), newBranch];
    const updatedStore = { ...store, branches: updatedBranches };
    setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
    syncStoreToMaster(updatedStore);
    showToast(`เพิ่มสาขาใหม่ "${newBranch.name}" (โควต้า ${newBranch.maxDevices} เครื่อง) เรียบร้อยแล้ว`, 'success');
    setBranchModal({ isOpen: false, store: null, name: '', maxDevices: 3, spreadsheetId: '' });
  };

  // Delete Branch
  const handleDeleteBranch = (store, branch) => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันลบสาขา',
      message: `ต้องการลบ "${branch.name}" ออกจากร้าน ${store.storeName} ใช่หรือไม่?`,
      confirmText: 'ลบสาขา',
      cancelText: 'ยกเลิก',
      variant: 'danger',
      onConfirm: () => {
        const updatedBranches = store.branches.filter((b) => b.id !== branch.id);
        const updatedStore = { ...store, branches: updatedBranches };
        setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
        syncStoreToMaster(updatedStore);
        showToast(`ลบสาขา ${branch.name} เรียบร้อยแล้ว`, 'success');
      }
    });
  };

  // Device Toggle
  const handleToggleDeviceApproval = (store, device) => {
    const updatedDevs = (store.authorizedDevices || []).map((d) =>
      d.id === device.id ? { ...d, isApproved: !d.isApproved } : d
    );
    const updatedStore = { ...store, authorizedDevices: updatedDevs };
    setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
    syncStoreToMaster(updatedStore);
    showToast(
      device.isApproved ? `ระงับการใช้งาน ${device.name}` : `อนุมัติการใช้งาน ${device.name} แล้ว`,
      'info'
    );
  };

  // Delete Device
  const handleDeleteDevice = (store, device) => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันลบอุปกรณ์',
      message: `คุณต้องการลบอุปกรณ์ "${device.name}" (${device.id}) ออกจากการลงทะเบียนหรือไม่?`,
      confirmText: 'ลบอุปกรณ์',
      cancelText: 'ยกเลิก',
      variant: 'danger',
      onConfirm: () => {
        const updatedDevs = (store.authorizedDevices || []).filter((d) => d.id !== device.id);
        const updatedStore = { ...store, authorizedDevices: updatedDevs };
        setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
        syncStoreToMaster(updatedStore);
        showToast(`ลบอุปกรณ์ ${device.name} แล้ว`, 'success');
      }
    });
  };

  // Custom System Popup for Adding Device
  const handleOpenAddDeviceModal = (store) => {
    setPromptDialog({
      isOpen: true,
      title: 'เพิ่มอุปกรณ์ / จุด POS ประจำร้าน',
      label: 'ระบุชื่ออุปกรณ์หรือจุดประจำการ (เช่น เครื่องแคชเชียร์ 1, แท็บเล็ตชงกาแฟ, จอ KDS)',
      placeholder: 'เครื่องแคชเชียร์หน้าร้าน 1',
      value: '',
      onConfirm: (devName) => {
        if (!devName?.trim()) {
          showToast('กรุณาระบุชื่ออุปกรณ์', 'warning');
          return;
        }
        const newDevId = `DEV-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.floor(
          1000 + Math.random() * 9000
        )}`;
        const newDev = {
          id: newDevId,
          name: devName.trim(),
          isApproved: true,
          addedAt: new Date().toISOString()
        };
        const updatedDevs = [...(store.authorizedDevices || []), newDev];
        const updatedStore = { ...store, authorizedDevices: updatedDevs };
        setStores(stores.map((s) => (s.storeId === store.storeId ? updatedStore : s)));
        syncStoreToMaster(updatedStore);
        showToast(`เพิ่มอุปกรณ์ "${devName}" สำเร็จ (ID: ${newDevId})`, 'success');
      }
    });
  };

  // Quick Notify Key Expiry / Send Message to Store
  const handleNotifyKeyExpiry = (store) => {
    const isExpired = new Date(store.expiry) < new Date();
    const expiryStr = new Date(store.expiry).toLocaleDateString('th-TH');
    const title = isExpired
      ? `[ด่วน] ลิขสิทธิ์ระบบของร้าน ${store.storeName} หมดอายุแล้ว`
      : `[แจ้งเตือน] ลิขสิทธิ์ระบบของร้าน ${store.storeName} กำหนดหมดอายุ ${expiryStr}`;
    const content = `เรียนผู้ดูแลร้าน ${store.storeName} ลิขสิทธิ์ Store Key: ${store.ownerKey} กำหนดหมดอายุ ${expiryStr} กรุณาติดต่อผู้ดูแลศูนย์กลางเพื่อต่ออายุการใช้งานอุปกรณ์ ${store.authorizedDevices?.length || 0} เครื่อง`;

    const newMsg = {
      id: `msg-${Date.now()}`,
      targetStoreId: store.storeId,
      targetDomain: getStorePlatform(store),
      title,
      content,
      sender: 'Super Admin',
      priority: isExpired ? 'urgent' : 'warning',
      createdAt: new Date().toISOString()
    };

    const updated = [newMsg, ...storeMessages];
    setStoreMessages(updated);
    saveStoredStoreMessages(updated);
    showToast(`ส่งข้อความแจ้งเตือนไปยัง ${store.storeName} เรียบร้อยแล้ว`, 'success');
  };

  // --- SOCIAL LOGIN SAVING ---
  const handleSaveSocialConfig = async () => {
    setSavingSocial(true);
    try {
      const res = await saveCentralSocialConfigToMaster(socialConfig);
      if (res?.success) {
        showToast('บันทึกการตั้งค่า Social Login รวมศูนย์ทุกแพลตฟอร์มสำเร็จ!', 'success');
      } else {
        showToast(res?.error || 'บันทึกไม่สำเร็จ (ต้องเป็นบัญชีเจ้าของ)', 'warning');
      }
    } catch (err) {
      showToast('บันทึกลง Supabase ไม่สำเร็จ: ' + err.message, 'warning');
    } finally {
      setSavingSocial(false);
    }
  };

  // --- DOMAIN GROUPS & CODE GENERATOR ---
  const handleAddDomainGroup = () => {
    if (!editingDomain.name || !editingDomain.primaryDomain) {
      showToast('กรุณากรอกชื่อกลุ่มและ Primary Domain', 'warning');
      return;
    }
    const newGrp = {
      id: `grp-${Date.now()}`,
      platform: editingDomain.platform,
      name: editingDomain.name,
      primaryDomain: editingDomain.primaryDomain.trim(),
      aliases: editingDomain.aliases ? editingDomain.aliases.split(',').map((a) => a.trim()) : [],
      apiKey: editingDomain.apiKey || `KEY_API_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      status: 'active',
      sslVerified: true,
      note: editingDomain.note
    };
    const updated = [...domainGroups, newGrp];
    setDomainGroups(updated);
    saveStoredDomainGroups(updated);
    setNewDomainModal(false);
    setEditingDomain({ name: '', platform: 'custom_web', primaryDomain: '', aliases: '', apiKey: '', note: '' });
    showToast(`เพิ่มกลุ่มโดเมน ${newGrp.name} เรียบร้อยแล้ว`, 'success');
  };

  const handleDeleteDomainGroup = (grp) => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันลบกลุ่มโดเมน',
      message: `คุณต้องการลบกลุ่มโดเมน "${grp.name}" (${grp.primaryDomain}) ใช่หรือไม่?`,
      confirmText: 'ลบกลุ่มโดเมน',
      cancelText: 'ยกเลิก',
      variant: 'danger',
      onConfirm: () => {
        const updated = domainGroups.filter((g) => g.id !== grp.id);
        setDomainGroups(updated);
        saveStoredDomainGroups(updated);
        showToast(`ลบกลุ่มโดเมน ${grp.name} แล้ว`, 'success');
      }
    });
  };

  // Filtered Stores
  const filteredStores = stores.filter((st) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      st.storeName?.toLowerCase().includes(q) ||
      st.storeSlug?.toLowerCase().includes(q) ||
      st.ownerKey?.toLowerCase().includes(q) ||
      st.storeId?.toLowerCase().includes(q) ||
      st.adminUser?.toLowerCase().includes(q);

    if (!matchQuery) return false;
    if (selectedDomainFilter === 'all') return true;

    const plat = getStorePlatform(st);
    if (selectedDomainFilter === 'demo') return st.isDemoStore;
    return plat === selectedDomainFilter;
  });

  // Calculate Group Counts
  const groupCounts = {
    all: stores.length,
    iampos: stores.filter((s) => getStorePlatform(s) === 'iampos').length,
    imposlite: stores.filter((s) => getStorePlatform(s) === 'imposlite').length,
    hotelth: stores.filter((s) => getStorePlatform(s) === 'hotelth').length,
    garageth: stores.filter((s) => getStorePlatform(s) === 'garageth').length,
    gas: stores.filter((s) => getStorePlatform(s) === 'gas').length,
    demo: stores.filter((s) => s.isDemoStore).length
  };

  const pendingTrialCount = trialApps.filter((a) => a.status === 'trial_active').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-['Prompt',sans-serif]">
      {/* Toast Notification Stack */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-2xl shadow-2xl border text-xs flex items-center gap-3 backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-200 ${
              t.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
                : t.type === 'warning'
                ? 'bg-amber-950/90 border-amber-500/30 text-amber-200'
                : 'bg-indigo-950/90 border-indigo-500/30 text-indigo-200'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : t.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-indigo-400 shrink-0" />
            )}
            <span className="flex-1 font-medium">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 p-0.5 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base lg:text-lg tracking-tight text-slate-100">
                  LICENSAPP MASTER HUB
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                ระบบจัดการสิทธิ์ Multi-Domain (IAM POS, Lite, HotelTH, GarageTH, GAS)
              </p>
            </div>
          </div>

          {/* Navigation Bar */}
          <nav className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-2xl border border-slate-800 flex-wrap">
            <button
              onClick={() => setActiveTab('stores')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'stores'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>ร้านค้า & คีย์ ({stores.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('trials')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'trials'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>ขอสิทธิ์ Demo Sandbox</span>
              {pendingTrialCount > 0 && (
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-bold ml-1">
                  {pendingTrialCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('domains')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'domains'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>กลุ่มโดเมน & Gen API ({domainGroups.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('devsecurity')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'devsecurity'
                  ? 'bg-rose-500 text-white font-bold shadow-md shadow-rose-500/20'
                  : 'text-rose-400 hover:text-rose-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>ตรวจจับการขโมยคีย์ ({deviceSecurityLogs.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('messages')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'messages'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>แจ้งเตือนคีย์ ({storeMessages.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('social')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'social'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Social Login API</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'security'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>ความปลอดภัย</span>
            </button>
          </nav>

          {/* User profile & Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-medium text-slate-200">{session?.username || 'admin'}</div>
              <div className="text-[10px] text-slate-400 font-mono">gzcript@gmail.com</div>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700/60 transition-colors"
              title="ออกจากระบบ"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* ================= TAB 1: STORES & LICENSES ================= */}
        {activeTab === 'stores' && (
          <div className="space-y-6">
            {/* Domain Group Filter Pills in Stores Tab */}
            <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-medium mr-2 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-amber-400" />
                จัดกลุ่มโดเมนร้านค้า:
              </span>

              <button
                onClick={() => setSelectedDomainFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedDomainFilter === 'all'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                ทั้งหมด ({groupCounts.all})
              </button>

              <button
                onClick={() => setSelectedDomainFilter('imposlite')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedDomainFilter === 'imposlite'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-amber-400/90 hover:text-amber-300 border border-slate-800'
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>IAM POS Lite ({groupCounts.imposlite})</span>
              </button>

              <button
                onClick={() => setSelectedDomainFilter('iampos')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedDomainFilter === 'iampos'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-emerald-400/90 hover:text-emerald-300 border border-slate-800'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>IAM POS Pro ({groupCounts.iampos})</span>
              </button>

              <button
                onClick={() => setSelectedDomainFilter('hotelth')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedDomainFilter === 'hotelth'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-blue-400/90 hover:text-blue-300 border border-slate-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>HotelTH PMS ({groupCounts.hotelth})</span>
              </button>

              <button
                onClick={() => setSelectedDomainFilter('garageth')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedDomainFilter === 'garageth'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-rose-400/90 hover:text-rose-300 border border-slate-800'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>GarageTH Auto ({groupCounts.garageth})</span>
              </button>

              <button
                onClick={() => setSelectedDomainFilter('gas')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedDomainFilter === 'gas'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-indigo-400/90 hover:text-indigo-300 border border-slate-800'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>GAS Hybrid ({groupCounts.gas})</span>
              </button>

              <button
                onClick={() => setSelectedDomainFilter('demo')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedDomainFilter === 'demo'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                    : 'bg-slate-950/60 text-purple-400 hover:text-purple-300 border border-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>คีย์ Demo ทุกระบบ ({groupCounts.demo})</span>
              </button>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อร้าน, รหัสร้าน, Key, หรือ Username..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-2">
                {/* View Switcher: Cards vs Table */}
                <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                  <button
                    onClick={() => handleSelectViewMode('cards')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                      storeViewMode === 'cards'
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="มุมมองการ์ดแบบละเอียด"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">การ์ดละเอียด</span>
                  </button>
                  <button
                    onClick={() => handleSelectViewMode('table')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                      storeViewMode === 'table'
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="มุมมองตารางลิสต์ ค้นหาง่าย คลิกลงมาปรับแต่ง"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>ตารางลิสต์</span>
                  </button>
                </div>

                <button
                  onClick={loadStoresAndConfig}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
                  title="รีเฟรชข้อมูลจาก Master DB"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>

                <button
                  onClick={handleAddNewStore}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>สร้างร้านค้า / เพิ่ม Key ร้าน</span>
                </button>
              </div>
            </div>

            {/* Store List / Cards Container */}
            {filteredStores.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800/80">
                <Store className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-300">ไม่พบร้านค้าในหมวดหมู่นี้</h3>
                <p className="text-xs text-slate-500 mt-1">
                  เลือกหมวดหมู่โดเมนอื่น หรือกดปุ่ม "สร้างร้านค้า / เพิ่ม Key ร้าน"
                </p>
              </div>
            ) : storeViewMode === 'table' ? (
              /* ================= TABLE LIST VIEW WITH EXPANDABLE ROW ================= */
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-200">
                    <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-3.5 px-4">ร้านค้า & แพลตฟอร์ม</th>
                        <th className="py-3.5 px-4">Store Key</th>
                        <th className="py-3.5 px-4">สาขา / อุปกรณ์</th>
                        <th className="py-3.5 px-4">ผู้ดูแลร้าน</th>
                        <th className="py-3.5 px-4">สถานะ & หมดอายุ</th>
                        <th className="py-3.5 px-4 text-right">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredStores.map((store) => {
                        const plat = getStorePlatform(store);
                        const platMeta = PLATFORM_OPTIONS.find((p) => p.id === plat) || PLATFORM_OPTIONS[1];
                        const isExpired = new Date(store.expiry) < new Date();

                        return (
                          <tr
                            key={store.storeId}
                            onClick={() => setDetailStoreId(store.storeId)}
                            className="cursor-pointer transition-colors hover:bg-slate-800/40"
                          >
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs text-slate-950 shrink-0 shadow"
                                    style={{ backgroundColor: store.themeColor || '#F59E0B' }}
                                  >
                                    {store.storeName?.slice(0, 1) || 'P'}
                                  </div>
                                  <div>
                                    <div className="font-bold text-slate-100 flex items-center gap-1.5">
                                      <span>{store.storeName}</span>
                                      <span className="text-[10px] font-mono text-slate-400">({store.storeId})</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
                                        {platMeta.badge}
                                      </span>
                                      {store.isDemoStore && (
                                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-purple-500/20 text-purple-300 font-bold">
                                          Demo
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 font-mono text-xs">
                                <span className="text-amber-400 font-bold block">{store.ownerKey}</span>
                                <span className="text-[10px] text-slate-500">
                                  {store.authorizedDevices?.length || 0} เครื่องที่ผูกไว้
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-[11px]">
                                <span className="font-semibold text-slate-200">
                                  {store.branches?.length || 0} สาขา
                                </span>
                                <span className="text-slate-400 block text-[10px]">
                                  (โควต้าร้าน {store.maxDevices || 3} เครื่อง)
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-[11px]">
                                <span className="font-mono text-slate-300">{store.adminUser || 'admin'}</span>
                                {store.phone && (
                                  <span className="text-slate-500 block text-[10px]">{store.phone}</span>
                                )}
                              </td>

                              <td className="py-3.5 px-4">
                                {isExpired ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-bold">
                                    หมดอายุ
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                                    {new Date(store.expiry).toLocaleDateString('th-TH')}
                                  </span>
                                )}
                              </td>

                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    onClick={() => {
                                      setEditingStore(store);
                                      setIsStoreModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                                    title="แก้ไขร้านค้า"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    onClick={() => setDetailStoreId(store.storeId)}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold"
                                  >
                                    <span>ดูรายละเอียด</span>
                                    <ChevronDown className="w-3 h-3 -rotate-90" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* ================= COMPACT GROUPED CARD VIEW ================= */
              <div className="space-y-8">
                {PLATFORM_OPTIONS.map((platMeta) => {
                  const groupStores = filteredStores.filter((s) => getStorePlatform(s) === platMeta.id);
                  if (groupStores.length === 0) return null;
                  return (
                    <section key={platMeta.id} className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <h3 className="text-sm font-bold text-slate-200">{platMeta.name}</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                          {groupStores.length} ร้าน
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">{platMeta.defaultDomain}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {groupStores.map((store) => {
                          const meta = PLATFORM_OPTIONS.find((p) => p.id === getStorePlatform(store)) || platMeta;
                          const isExpired = new Date(store.expiry) < new Date();
                          const deviceCount = store.authorizedDevices?.length || 0;
                          return (
                            <div
                              key={store.storeId}
                              role="button"
                              tabIndex={0}
                              onClick={() => setDetailStoreId(store.storeId)}
                              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setDetailStoreId(store.storeId); }}
                              className="group relative text-left rounded-2xl bg-slate-900/90 border border-slate-800/90 hover:border-amber-500/40 hover:bg-slate-900 p-4 transition-all shadow-lg cursor-pointer"
                            >
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditingStore(store); setIsStoreModalOpen(true); }}
                                className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-amber-300 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="แก้ไขร้านค้า"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <div className="flex items-start gap-3 pr-8">
                                <div
                                  className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-base text-slate-950 shrink-0 shadow"
                                  style={{ backgroundColor: store.themeColor || '#F59E0B' }}
                                >
                                  {store.storeName?.slice(0, 1) || 'P'}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <h4 className="font-bold text-sm text-slate-100 truncate">{store.storeName}</h4>
                                    {store.isDemoStore && <Sparkles className="w-3.5 h-3.5 text-purple-300 shrink-0" />}
                                  </div>
                                  <div className="text-[10px] font-mono text-slate-500 truncate">{store.storeId}</div>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">{meta.badge}</span>
                                    {isExpired ? (
                                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">หมดอายุ</span>
                                    ) : (
                                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">Active</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-3 pt-3 border-t border-slate-800/70 grid grid-cols-3 gap-2 text-center">
                                <div>
                                  <div className="text-sm font-bold text-slate-200">{deviceCount}</div>
                                  <div className="text-[9px] text-slate-500">อุปกรณ์</div>
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-slate-200">{store.branches?.length || 0}</div>
                                  <div className="text-[9px] text-slate-500">สาขา</div>
                                </div>
                                <div>
                                  <div className="text-[11px] font-bold text-slate-200">
                                    {new Date(store.expiry).toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: '2-digit' })}
                                  </div>
                                  <div className="text-[9px] text-slate-500">หมดอายุ</div>
                                </div>
                              </div>

                              <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px]">
                                <span className="font-mono text-amber-400/90 truncate">{store.ownerKey}</span>
                                <span className="text-slate-500 shrink-0 flex items-center gap-1">
                                  ดูรายละเอียด
                                  <ChevronDown className="w-3 h-3 -rotate-90" />
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {/* ================= STORE DETAIL MODAL ================= */}
            {detailStore && (
              <div
                className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
                onClick={() => setDetailStoreId(null)}
              >
                <div
                  className="w-full max-w-5xl my-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="grid grid-cols-1 gap-6">
                    {[detailStore].map((store) => {
                      const plat = getStorePlatform(store);
                      const platMeta = PLATFORM_OPTIONS.find((p) => p.id === plat) || PLATFORM_OPTIONS[1];
                      const isExpired = new Date(store.expiry) < new Date();
                      const targetDomainUrl = platMeta.defaultDomain;

                      return (
                        <div
                          key={store.storeId}
                          className="bg-slate-900/95 border border-slate-800/90 rounded-3xl p-6 shadow-2xl"
                        >
                      {/* Store Header */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                        <div className="flex items-start gap-4">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg text-slate-950 shrink-0 shadow-md"
                            style={{ backgroundColor: store.themeColor || '#F59E0B' }}
                          >
                            {store.storeName?.slice(0, 1) || 'P'}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-slate-100">{store.storeName}</h3>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                                {store.storeId}
                              </span>
                              <span
                                className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                                  plat === 'iampos'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                    : plat === 'hotelth'
                                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                    : plat === 'garageth'
                                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                    : plat === 'gas'
                                    ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                }`}
                              >
                                {platMeta.badge}
                              </span>

                              {store.isDemoStore && (
                                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold flex items-center gap-1">
                                  <Sparkles className="w-3 h-3 text-amber-300" />
                                  <span>Demo Trial Sandbox</span>
                                </span>
                              )}

                              {isExpired ? (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold">
                                  คีย์หมดอายุ
                                </span>
                              ) : (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                  Active (หมดอายุ: {new Date(store.expiry).toLocaleDateString('th-TH')})
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-400 mt-1">
                              โดเมนเป้าหมาย: <span className="font-mono text-slate-300">{targetDomainUrl}</span>
                              {store.contactPerson && ` • ผู้ติดต่อ: ${store.contactPerson} (${store.phone || '-'})`}
                            </p>
                          </div>
                        </div>

                        {/* Top Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                          <button
                            onClick={() => setDetailStoreId(null)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700/60 transition-colors"
                            title="ปิดรายละเอียด"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>ปิด</span>
                          </button>

                          {store.isDemoStore && (
                            <button
                              onClick={() => handleConvertTrial(store)}
                              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-600/20"
                              title="แปลงจาก Demo เป็นร้านจริงทันทีโดยใช้ฐานข้อมูลและคีย์เดิมต่อเนื่อง"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              <span>อนุมัติเป็นร้านค้าจริง</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleNotifyKeyExpiry(store)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-xs text-amber-300 border border-amber-500/20 transition-colors"
                            title="ส่งแจ้งเตือนต่ออายุคีย์หาร้านนี้"
                          >
                            <Bell className="w-3.5 h-3.5" />
                            <span>แจ้งเตือนคีย์</span>
                          </button>

                          <button
                            onClick={() => {
                              setEditingStore(store);
                              setIsStoreModalOpen(true);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700/60 transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>แก้ไข</span>
                          </button>

                          <button
                            onClick={() => handleDeleteStore(store)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-400 border border-rose-500/20 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>ลบ</span>
                          </button>
                        </div>
                      </div>

                      {/* Store Credentials & License CD-Key Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 border-b border-slate-800/80">
                        {/* Owner License Key & Active Devices */}
                        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-medium mb-1 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                              Store License Key {store.isDemoStore ? '(Demo Trial)' : '(Production)'}
                            </span>
                            <button
                              onClick={() => copyToClipboard(store.ownerKey, `key-${store.storeId}`, 'คัดลอก Key ร้านเรียบร้อย')}
                              className="text-amber-400 hover:text-amber-300 transition-colors"
                              title="คัดลอกคีย์"
                            >
                              {copiedKey === `key-${store.storeId}` ? (
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                          <div className="font-mono text-xs font-bold text-amber-300 tracking-wider break-all">
                            {store.ownerKey}
                          </div>

                          {/* Hardware ID / Device ID ของเครื่องที่เปิดใช้งาน */}
                          <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1">
                            <div className="text-[10px] text-slate-400 flex items-center justify-between">
                              <span className="flex items-center gap-1">
                                <Laptop className="w-3 h-3 text-emerald-400" />
                                Hardware ID ที่ใช้งาน:
                              </span>
                              <span className="font-mono text-[9px] text-emerald-400">
                                {store.authorizedDevices?.length || 0} เครื่อง
                              </span>
                            </div>
                            {(!store.authorizedDevices || store.authorizedDevices.length === 0) ? (
                              <div className="font-mono text-[10px] text-slate-500 italic">
                                ยังไม่มีเครื่องเชื่อมต่อ (รอเปิดหน้าร้าน)
                              </div>
                            ) : (
                              <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                                {store.authorizedDevices.map((d, dIdx) => (
                                  <div
                                    key={d.id || dIdx}
                                    className="flex items-center justify-between gap-1 text-[10px] font-mono bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800"
                                  >
                                    <span className="text-emerald-300 font-bold truncate" title={d.name || d.id}>
                                      {d.id}
                                    </span>
                                    <span className="text-slate-400 text-[9px] shrink-0">
                                      {d.name || 'POS'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Backoffice Credentials */}
                        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-medium mb-1">
                            User / Pass ร้านค้า (เข้า Backoffice)
                          </div>
                          <div className="text-xs text-slate-200">
                            User: <span className="font-mono font-semibold text-slate-100">{store.adminUser || 'admin'}</span> | Pass:{' '}
                            <span className="font-mono font-semibold text-slate-100">{store.adminPass || 'admin1234'}</span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1 truncate">
                            Email: {store.adminEmail || 'ไม่ได้ระบุ'}
                          </div>
                        </div>

                        {/* Staff & User Accounts created by Store */}
                        <div className="mt-5 space-y-3 pt-4 border-t border-slate-800">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                              <UserCheck className="w-4 h-4 text-emerald-400" />
                              <span>รายชื่อผู้ใช้ & พนักงานที่ร้านสร้าง (Staff & Users)</span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-normal">
                                {((store.staffMembers?.length || 0) + (store.adminUser ? 1 : 0))} บัญชี
                              </span>
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                            {/* Primary Admin/Owner Account */}
                            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-xs text-slate-200 truncate">{store.adminUser || 'admin'}</span>
                                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold">
                                    Admin (เจ้าของ)
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                  Pass: <span className="text-slate-300 font-bold">{store.adminPass || '••••••'}</span>
                                </div>
                              </div>
                              <span className="text-[10px] text-slate-500">ทุกสาขา</span>
                            </div>

                            {/* Additional Staff Accounts created by Store Owner */}
                            {(store.staffMembers || []).map((staff, sIdx) => {
                              const assignedBranch = (store.branches || []).find((b) => b.id === staff.branchId);
                              return (
                                <div
                                  key={staff.id || `st-${sIdx}`}
                                  className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-xs text-slate-200 truncate">{staff.name || staff.username}</span>
                                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold uppercase">
                                        {staff.role || 'staff'}
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                      User: <strong className="text-slate-300">{staff.username}</strong>
                                      {staff.password && (
                                        <> | Pass: <span className="text-slate-300 font-bold">{staff.password}</span></>
                                      )}
                                    </div>
                                  </div>
                                  <span className="text-[10px] text-slate-500 truncate max-w-[80px]">
                                    {assignedBranch?.name || staff.branchId || 'สาขาหลัก'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Direct URLs */}
                        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-medium mb-1">
                            URL หน้าร้าน & ลูกค้าสั่งเอง (Self-Order)
                          </div>
                          <div className="flex flex-col gap-1.5 text-[11px]">
                            <a
                              href={`${targetDomainUrl}/?store=${store.storeSlug || store.storeId}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 truncate"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>เข้าหน้าร้าน POS ({platMeta.badge})</span>
                            </a>
                            <a
                              href={`${targetDomainUrl}/?store=${store.storeSlug || store.storeId}_mode=customer`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 truncate"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>ลิงก์ลูกค้าสั่งเอง (Self-Order)</span>
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Branches & Devices Hierarchy with Anti-Theft Hardware Keys */}
                      <div className="mt-5 space-y-4 pt-4 border-t border-slate-800">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                            <GitBranch className="w-4 h-4 text-indigo-400" />
                            <span>โครงสร้างสาขา & อุปกรณ์ประจำสาขา (Store &gt; Branch &gt; Device)</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-normal">
                              {store.branches?.length || 0} สาขา
                            </span>
                          </h4>
                          <button
                            onClick={() => handleOpenAddBranchModal(store)}
                            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>เพิ่มสาขา</span>
                          </button>
                        </div>

                        {/* Branch Cards */}
                        <div className="grid grid-cols-1 gap-4">
                          {(store.branches || []).map((br) => (
                            <div
                              key={br.id}
                              className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3"
                            >
                              {/* Branch Header */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-indigo-400" />
                                  <span className="font-bold text-xs text-slate-100">{br.name}</span>
                                  <span className="text-[10px] font-mono text-slate-400">({br.code || br.id})</span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
                                    โควต้า: {br.maxDevices || 3} เครื่อง
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1.5 text-[11px] font-mono bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800">
                                    <span className="text-slate-400">Branch Key:</span>
                                    <span className="text-amber-400 font-bold select-all">{br.branchKey || 'ไม่มีคีย์'}</span>
                                    {br.branchKey && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          copyToClipboard(br.branchKey, `brk-${br.id}`, 'คัดลอกคีย์สาขาแล้ว');
                                        }}
                                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                                        title="คัดลอกคีย์สาขา"
                                      >
                                        {copiedKey === `brk-${br.id}` ? (
                                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    )}
                                  </div>

                                  <button
                                    onClick={() => handleOpenAddBranchDeviceModal(store, br.id)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/20 flex items-center gap-1"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>ออก Device Key ให้เครื่องสาขานี้</span>
                                  </button>

                                  <button
                                    onClick={() => handleDeleteBranch(store, br)}
                                    className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                                    title="ลบสาขา"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Nested Devices for this Branch */}
                              <div>
                                <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center justify-between">
                                  <span className="flex items-center gap-1.5">
                                    <Laptop className="w-3.5 h-3.5 text-amber-400" />
                                    อุปกรณ์และคีย์ควบคุมประจำจุดขาย ({br.devices?.length || 0} เครื่อง):
                                  </span>
                                  <span className="text-[10px] text-slate-500">
                                    🔒 ล็อก Hardware ID อัตโนมัติ (หากเครื่องอื่นขโมยคีย์ไปใช้จะถูกเตะออกทันที)
                                  </span>
                                </div>

                                {(!br.devices || br.devices.length === 0) ? (
                                  <div className="p-3 text-center rounded-xl bg-slate-900/40 border border-dashed border-slate-800 text-[11px] text-slate-500">
                                    ยังไม่มีอุปกรณ์ในสาขานี้ กดปุ่ม "ออก Device Key ให้เครื่องสาขานี้" ด้านบน
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                    {br.devices.map((dev) => (
                                      <div
                                        key={dev.id}
                                        className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between gap-2"
                                      >
                                        <div>
                                          <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                              <div className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                                                <span>{dev.name}</span>
                                                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-slate-800 text-indigo-300 font-mono uppercase">
                                                  {dev.role || 'POS'}
                                                </span>
                                              </div>
                                              <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                                Hardware ID: <strong className="text-slate-300">{dev.id}</strong>
                                              </div>
                                            </div>

                                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                                              dev.status === 'online'
                                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                                : 'bg-slate-800 text-slate-400'
                                            }`}>
                                              {dev.status === 'online' ? '🟢 ออนไลน์' : '⚪ ออฟไลน์'}
                                            </span>
                                          </div>

                                          {/* Dedicated Device License Key */}
                                          <div className="mt-2 p-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between text-[11px]">
                                            <div className="min-w-0">
                                              <span className="text-[9px] text-slate-400 block font-medium">Device License Key:</span>
                                              <span className="font-mono text-xs font-bold text-amber-300 truncate block">
                                                {dev.deviceKey || 'ยังไม่ได้กำหนดคีย์'}
                                              </span>
                                            </div>
                                            {dev.deviceKey && (
                                              <button
                                                onClick={() => copyToClipboard(dev.deviceKey, `devk-${dev.id}`, 'คัดลอก Device Key เรียบร้อย')}
                                                className="text-amber-400 hover:text-amber-300 ml-2"
                                                title="คัดลอก Device Key"
                                              >
                                                <Copy className="w-3.5 h-3.5" />
                                              </button>
                                            )}
                                          </div>
                                        </div>

                                        {/* Device Actions & Conflict Simulation */}
                                        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                                          <button
                                            onClick={() => handleSimulateConflict(store, br.id, dev)}
                                            className="text-[10px] px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 flex items-center gap-1"
                                            title="จำลองสถานการณ์มีเครื่องแปลกหน้าพยายามขโมยคีย์นี้ไปใช้งาน"
                                          >
                                            <AlertTriangle className="w-3 h-3" />
                                            <span>ทดสอบจำลองขโมยคีย์</span>
                                          </button>

                                          <button
                                            onClick={() => handleDeleteBranchDevice(store, br.id, dev)}
                                            className="p-1 rounded text-slate-500 hover:text-rose-400"
                                            title="ลบอุปกรณ์นี้"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB: ANTI-THEFT & DEVICE SECURITY LOGS ================= */}
        {activeTab === 'devsecurity' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-rose-400" />
                  ระบบตรวจจับการขโมยคีย์ & จัดการข้อขัดแย้งเครื่อง (Anti-Theft Enforcement)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  เมื่อมีเครื่องแปลกหน้าพยายามนำ Device Key หรือ Store Key ไปเปิดใช้งานซ้ำ ระบบจะบล็อกเครื่องแปลกหน้าทันที และคงสิทธิ์เครื่องเดิมไว้อย่างปลอดภัย
                </p>
              </div>

              <button
                onClick={() => {
                  setDeviceSecurityLogs(getDeviceSecurityLogs());
                  showToast('รีเฟรช Security Logs เรียบร้อย', 'info');
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>รีเฟรช Logs</span>
              </button>
            </div>

            <div className="space-y-3">
              {deviceSecurityLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-5 rounded-3xl bg-rose-950/20 border border-rose-500/30 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-rose-500/20 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-300 font-bold text-[10px]">
                        🚨 DETECTED & BLOCKED
                      </span>
                      <span className="font-mono text-slate-300 font-semibold">{log.id}</span>
                      <span className="text-slate-400">ร้าน: {log.storeId} ({log.branchId})</span>
                    </div>
                    <span className="text-slate-400 text-[11px]">
                      เวลา: {new Date(log.timestamp).toLocaleString('th-TH')}
                    </span>
                  </div>

                  <p className="text-xs text-rose-200 leading-relaxed font-medium">
                    {log.message}
                  </p>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] font-mono">
                    <div>
                      <span className="text-slate-500 block">Device Key ที่ถูกพยายามใช้:</span>
                      <span className="text-amber-400 font-bold truncate block">{log.deviceKey}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">เครื่องเจ้าของสิทธิ์ (ของจริง):</span>
                      <span className="text-emerald-400 font-bold truncate block">{log.legitimateDeviceId} (ออนไลน์ปกติ)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">เครื่องแปลกหน้า (ผู้บุกรุก):</span>
                      <span className="text-rose-400 font-bold truncate block">{log.intruderDeviceId} (ถูกล็อค 1 ชม.)</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        {/* ================= TAB 2: TRIAL SANDBOX REQUESTS ================= */}
        {activeTab === 'trials' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  รายการร้านค้าที่ขอทดลองใช้ Demo Sandbox (Device-Locked Trial)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  ลูกค้ายื่นขอทดลองใช้งานจากหน้าแรกของระบบ โดยล็อก Mac Address / Device ID เครื่องนั้นไว้ และสามารถกดแปลงเป็นร้านจริงได้ในคลิกเดียว!
                </p>
              </div>

              <button
                onClick={() => {
                  const demoName = prompt('ระบุชื่อร้านค้าสำหรับสร้าง Trial Sandbox จำลอง:');
                  if (!demoName) return;
                  const res = submitTrialApplication({
                    domain: 'https://imposlite.web.app',
                    platform: 'imposlite',
                    deviceId: `DEV-SIMULATED-${Math.floor(1000 + Math.random() * 9000)}`,
                    storeName: demoName,
                    contactName: 'ผู้ขอทดลองใช้งาน',
                    phone: '081-000-0000',
                    email: 'trial@sample.com'
                  });
                  setTrialApps(getStoredTrialApplications());
                  showToast('สร้างคำขอ Trial Sandbox เรียบร้อยแล้ว', 'success');
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-lg shadow-purple-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>จำลองคำขอ Demo ใหม่</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {trialApps.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800/80">
                  <Zap className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-slate-300">ยังไม่มีคำขอทดลองใช้งาน Demo</h3>
                  <p className="text-xs text-slate-500 mt-1">เมื่อลูกค้ากดสมัครขอใช้บริการหรือขอ Demo จากหน้าร้านค้า รายการจะปรากฏที่นี่</p>
                </div>
              ) : (
                trialApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800/90 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-base text-slate-100">{app.storeName}</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                          {app.id}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold uppercase">
                          {app.platform}
                        </span>
                        <span
                          className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                            app.status === 'converted_to_production'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}
                        >
                          {app.status === 'converted_to_production' ? '✅ อนุมัติเป็นร้านจริงแล้ว' : '⏳ กำลังทดลองใช้ (Sandbox)'}
                        </span>
                      </div>

                      <div className="text-xs text-slate-300 space-y-1">
                        <div>
                          ผู้ติดต่อ: <strong>{app.contactPerson || '-'}</strong> ({app.phone || '-'}) • อีเมล: {app.adminEmail || '-'}
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                          <span>🔒 Locked Device ID:</span>
                          <span className="text-amber-400 font-bold">{app.deviceId}</span>
                          <span className="text-slate-500">(ใช้กับเครื่องอื่นไม่ได้)</span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Trial Key: <strong className="text-purple-300">{app.trialKey}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 self-end lg:self-center">
                      {app.status !== 'converted_to_production' ? (
                        <button
                          onClick={() => handleConvertTrial(app)}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs transition-all shadow-lg shadow-emerald-500/20"
                        >
                          <Zap className="w-4 h-4 fill-slate-950" />
                          <span>อนุมัติเป็นร้านค้าจริงทันที (1-Click)</span>
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          ใช้งานบนระบบหลักแล้ว
                        </span>
                      )}

                      <button
                        onClick={() => {
                          const updated = trialApps.filter((a) => a.id !== app.id);
                          setTrialApps(updated);
                          saveStoredTrialApplications(updated);
                          showToast('ลบรายการคำขอ Demo แล้ว', 'success');
                        }}
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="ลบคำขอ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: DOMAIN GROUPS & CODE GENERATOR ================= */}
        {activeTab === 'domains' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-400" />
                  การจัดกลุ่มโดเมน & เครื่องมือ Gen Code API สำหรับระบบภายนอก
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  สร้างกลุ่มโดเมนใหม่ (garageth, hotelth, custom web) พร้อม Generate Code เชื่อมต่อ License, Hardware Lock และ Social Login API
                </p>
              </div>

              <button
                onClick={() => setNewDomainModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-500 hover:from-indigo-500 hover:to-amber-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-indigo-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มกลุ่มโดเมนใหม่</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {domainGroups.map((grp) => {
                const plat = PLATFORM_OPTIONS.find((p) => p.id === grp.platform) || PLATFORM_OPTIONS[5];
                return (
                  <div
                    key={grp.id}
                    className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {plat.badge}
                        </span>
                        <button
                          onClick={() => handleDeleteDomainGroup(grp)}
                          className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                          title="ลบกลุ่มโดเมน"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="font-bold text-base text-slate-100">{grp.name}</h3>
                      <p className="text-xs text-slate-400 mt-1">{grp.note || plat.description}</p>

                      <div className="mt-4 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                        <div className="text-[11px] text-slate-400">
                          Primary Domain:{' '}
                          <a
                            href={grp.primaryDomain}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-amber-400 hover:underline block truncate font-medium mt-0.5"
                          >
                            {grp.primaryDomain}
                          </a>
                        </div>

                        {/* Integration API Key */}
                        <div className="text-[11px] text-slate-400">
                          <div className="flex items-center justify-between">
                            <span>Integration API Key:</span>
                            <button
                              onClick={() => copyToClipboard(grp.apiKey || 'KEY_API_LIVE', `api-${grp.id}`, 'คัดลอก API Key แล้ว')}
                              className="text-amber-400 hover:text-amber-300"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-mono text-[10px] text-emerald-400 block truncate">
                            {grp.apiKey || 'KEY_API_MASTER_HUB_INTEGRATION'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setCodeGenModal({ isOpen: true, group: grp, language: 'javascript' })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Gen Code API</span>
                      </button>

                      <a
                        href={grp.primaryDomain}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-slate-200 text-[11px] flex items-center gap-1"
                      >
                        <span>เปิดเว็บ</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 4: STORE MESSAGING & NOTIFICATIONS ================= */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-amber-400" />
                  ระบบแจ้งเตือน & ข้อความสื่อสารกับผู้ดูแลร้าน
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  ส่งประกาศ ข้อความแจ้งคีย์หมดอายุ หรือแจ้งเตือนความปลอดภัยไปยังหน้า Backoffice ของร้านค้าแต่ละแห่ง
                </p>
              </div>

              <button
                onClick={() => setNewMessageModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20"
              >
                <Send className="w-4 h-4" />
                <span>เขียนข้อความแจ้งเตือนใหม่</span>
              </button>
            </div>

            <div className="space-y-4">
              {storeMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-6 rounded-3xl border shadow-xl backdrop-blur-sm transition-all ${
                    msg.priority === 'urgent'
                      ? 'bg-rose-950/20 border-rose-500/30'
                      : msg.priority === 'warning'
                      ? 'bg-amber-950/20 border-amber-500/30'
                      : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/60">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                          msg.priority === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : msg.priority === 'warning'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                        }`}
                      >
                        {msg.priority === 'urgent' ? 'ด่วนมาก' : msg.priority === 'warning' ? 'แจ้งเตือน' : 'ข่าวสาร'}
                      </span>
                      <h4 className="font-bold text-slate-100 text-sm">{msg.title}</h4>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>ส่งเมื่อ: {new Date(msg.createdAt).toLocaleString('th-TH')}</span>
                      <button
                        onClick={() => {
                          const updated = storeMessages.filter((m) => m.id !== msg.id);
                          setStoreMessages(updated);
                          saveStoredStoreMessages(updated);
                          showToast('ลบข้อความแล้ว', 'success');
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="py-3 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>

                  <div className="pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div>
                      เป้าหมาย:{' '}
                      <span className="font-semibold text-slate-200">
                        {msg.targetStoreId === 'ALL' ? 'ทุกร้านค้า' : `ร้าน: ${msg.targetStoreId}`}
                      </span>{' '}
                      ({msg.targetDomain === 'ALL' ? 'ทุกโดเมน' : msg.targetDomain})
                    </div>
                    <div className="text-slate-500">ผู้ส่ง: {msg.sender || 'Super Admin'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: CENTRAL SOCIAL LOGIN API ================= */}
        {activeTab === 'social' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-amber-400" />
                  ศูนย์กลางตั้งค่า Social Login API รวมศูนย์ (LINE, Google, Facebook, SMS)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  กำหนดค่า API เพียงจุดเดียว โดเมนลูกทั้งหมดดึงไปใช้ยืนยันตัวตนลูกค้าและสะสมแต้มทันที
                </p>
              </div>

              <button
                onClick={handleSaveSocialConfig}
                disabled={savingSocial}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
              >
                {savingSocial ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>บันทึก Social Login API กลาง</span>
              </button>
            </div>

            {/* Platform Sub-Tabs */}
            <div className="flex flex-wrap border-b border-slate-800 gap-2">
              <button
                onClick={() => setSocialPlatformTab('lite')}
                className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  socialPlatformTab === 'lite'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>IAM POS Lite (imposlite.web.app)</span>
              </button>

              <button
                onClick={() => setSocialPlatformTab('pro')}
                className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  socialPlatformTab === 'pro'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>IAM POS Pro (iampos.web.app)</span>
              </button>

              <button
                onClick={() => setSocialPlatformTab('hotelth')}
                className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  socialPlatformTab === 'hotelth'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>HotelTH (hotelth.web.app)</span>
              </button>

              <button
                onClick={() => setSocialPlatformTab('garageth')}
                className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  socialPlatformTab === 'garageth'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>GarageTH (garageth.web.app)</span>
              </button>

              <button
                onClick={() => setSocialPlatformTab('gas')}
                className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  socialPlatformTab === 'gas'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>GAS Hybrid (script.google.com)</span>
              </button>

              <button
                onClick={() => setSocialPlatformTab('custom')}
                className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  socialPlatformTab === 'custom'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Custom Web API</span>
              </button>
            </div>

            {/* Social Fields */}
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* LINE LIFF */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                      L
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">LINE LIFF & Messaging API</h4>
                      <p className="text-[10px] text-slate-400">สำหรับ Login ผ่านแอป LINE หน้าร้าน</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">LINE LIFF ID</label>
                    <input
                      type="text"
                      value={socialConfig[socialPlatformTab]?.lineLiffId || ''}
                      onChange={(e) =>
                        setSocialConfig({
                          ...socialConfig,
                          [socialPlatformTab]: {
                            ...socialConfig[socialPlatformTab],
                            lineLiffId: e.target.value
                          }
                        })
                      }
                      placeholder="เช่น 2001234567-abcdefgh"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">LINE Channel ID (Public)</label>
                    <input
                      type="text"
                      value={socialConfig[socialPlatformTab]?.lineChannelId || ''}
                      onChange={(e) =>
                        setSocialConfig({
                          ...socialConfig,
                          [socialPlatformTab]: {
                            ...socialConfig[socialPlatformTab],
                            lineChannelId: e.target.value
                          }
                        })
                      }
                      placeholder="ระบุ Channel ID (ห้ามใส่ Channel Secret)"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* GOOGLE OAUTH */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                      G
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Google OAuth 2.0</h4>
                      <p className="text-[10px] text-slate-400">Google One-Tap & Sign in with Google</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Google OAuth Client ID</label>
                    <input
                      type="text"
                      value={socialConfig[socialPlatformTab]?.googleClientId || ''}
                      onChange={(e) =>
                        setSocialConfig({
                          ...socialConfig,
                          [socialPlatformTab]: {
                            ...socialConfig[socialPlatformTab],
                            googleClientId: e.target.value
                          }
                        })
                      }
                      placeholder="เช่น 123456789-xxx.apps.googleusercontent.com"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* FACEBOOK LOGIN */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                      f
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Facebook App Login</h4>
                      <p className="text-[10px] text-slate-400">Meta for Developers App ID</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Facebook App ID</label>
                    <input
                      type="text"
                      value={socialConfig[socialPlatformTab]?.facebookAppId || ''}
                      onChange={(e) =>
                        setSocialConfig({
                          ...socialConfig,
                          [socialPlatformTab]: {
                            ...socialConfig[socialPlatformTab],
                            facebookAppId: e.target.value
                          }
                        })
                      }
                      placeholder="ระบุ Facebook App ID"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* SMS OTP GATEWAY */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">SMS OTP Gateway</h4>
                      <p className="text-[10px] text-slate-400">OTP เบอร์โทรศัพท์สำหรับลูกค้าสะสมแต้ม</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 px-3 py-2.5 text-[11px] text-amber-200/80 flex items-start gap-2">
                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      API Key / Secret ของ SMS Gateway ถูกเก็บไว้ฝั่งเซิร์ฟเวอร์ (Supabase Edge Function)
                      เท่านั้น ไม่ถูกส่งลงเบราว์เซอร์หรือฐานข้อมูลที่ client อ่านได้
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Sender Name (ชื่อผู้ส่ง)</label>
                    <input
                      type="text"
                      value={socialConfig[socialPlatformTab]?.smsOtpSenderName || ''}
                      onChange={(e) =>
                        setSocialConfig({
                          ...socialConfig,
                          [socialPlatformTab]: {
                            ...socialConfig[socialPlatformTab],
                            smsOtpSenderName: e.target.value
                          }
                        })
                      }
                      placeholder="เช่น IAMPOS"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 6: SECURITY POLICY ================= */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                ระบบความปลอดภัย & การหมุนเวียนรหัสผ่านรายเดือน
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                นโยบาย Anti-Brute-Force ล็อคเครื่องอัตโนมัติ 1 ชม. และการส่งรหัสผ่านใหม่ไปยังอีเมลผู้ดูแล
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">การส่งรหัสผ่านทุกเดือน</h3>
                    <p className="text-xs text-slate-400">gzcript@gmail.com</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  ระบบหมุนเวียนรหัสผ่านอัตโนมัติทุกๆ ต้นเดือน (ตามรอบปฏิทิน) และจัดส่งข้อมูลไปยัง{' '}
                  <strong className="text-amber-300 font-mono">gzcript@gmail.com</strong>
                </p>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">สถานะรอบเดือน:</span>
                    <span className="text-emerald-400 font-semibold">Active Ready</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Super User:</span>
                    <span className="text-slate-200 font-mono">admin</span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">Anti-Brute-Force & Hardware Lock</h3>
                    <p className="text-xs text-slate-400">ตรวจจับและบล็อกอัตโนมัติ 5 ครั้ง / 1 ชั่วโมง</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  เมื่อตรวจพบการกรอกรหัสผ่านผิดเกิน 5 ครั้ง ระบบจะทำการระงับ Machine Fingerprint ทันที 1 ชั่วโมง (3,600 วินาที)
                </p>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">โควต้าความพยายาม:</span>
                    <span className="text-slate-200 font-semibold">สูงสุด 5 ครั้ง</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">ระยะเวลาล็อค:</span>
                    <span className="text-rose-400 font-semibold">1 ชั่วโมง (60 นาที)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================= MODAL: CODE GENERATOR (SDK & API SAMPLES) ================= */}
      {codeGenModal.isOpen && codeGenModal.group && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-slate-100">
                  Integration SDK & API Code Generator: {codeGenModal.group.name}
                </h3>
              </div>
              <button
                onClick={() => setCodeGenModal({ isOpen: false, group: null, language: 'javascript' })}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="py-4 space-y-4">
              {/* Language Switcher */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCodeGenModal({ ...codeGenModal, language: 'javascript' })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    codeGenModal.language === 'javascript'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  JavaScript / React SDK
                </button>
                <button
                  onClick={() => setCodeGenModal({ ...codeGenModal, language: 'curl' })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    codeGenModal.language === 'curl'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  cURL REST API
                </button>
                <button
                  onClick={() => setCodeGenModal({ ...codeGenModal, language: 'gas' })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    codeGenModal.language === 'gas'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Google Apps Script (GAS)
                </button>
              </div>

              {/* Generated Code Preview */}
              <div className="relative">
                <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-200 overflow-x-auto max-h-[380px] leading-relaxed">
                  {generateIntegrationSnippet({
                    language: codeGenModal.language,
                    domain: codeGenModal.group.primaryDomain,
                    apiKey: codeGenModal.group.apiKey,
                    platform: codeGenModal.group.platform,
                    socialConfig: socialConfig[codeGenModal.group.platform] || {}
                  })}
                </pre>
                <button
                  onClick={() => {
                    const code = generateIntegrationSnippet({
                      language: codeGenModal.language,
                      domain: codeGenModal.group.primaryDomain,
                      apiKey: codeGenModal.group.apiKey,
                      platform: codeGenModal.group.platform,
                      socialConfig: socialConfig[codeGenModal.group.platform] || {}
                    });
                    copyToClipboard(code, 'codegen-copy', 'คัดลอกโค้ด SDK สำเร็จ');
                  }}
                  className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs flex items-center gap-1.5 border border-slate-700/80 shadow-md"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>คัดลอกโค้ด</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      
      {/* ================= MODAL: ADD BRANCH ================= */}
      {branchModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-indigo-400" />
                <span>เพิ่มสาขาใหม่ ({branchModal.store?.storeName})</span>
              </h3>
              <button
                onClick={() => setBranchModal({ ...branchModal, isOpen: false })}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 mb-6 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">ชื่อสาขา</label>
                <input
                  type="text"
                  autoFocus
                  value={branchModal.name}
                  onChange={(e) => setBranchModal({ ...branchModal, name: e.target.value })}
                  placeholder="เช่น สาขา 2 (สยาม), สาขา ซอยอารีย์"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">โควต้าจำนวนอุปกรณ์ / เครื่องประจำสาขานี้</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={branchModal.maxDevices}
                  onChange={(e) => setBranchModal({ ...branchModal, maxDevices: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  กำหนดจำนวนเครื่องสูงสุดที่อนุญาตให้ใช้งานในสาขานี้พร้อมกัน
                </span>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Google Sheets ID ประจำสาขา (ถ้ามี หรือเว้นว่างเพื่อใช้ของร้าน)</label>
                <input
                  type="text"
                  value={branchModal.spreadsheetId}
                  onChange={(e) => setBranchModal({ ...branchModal, spreadsheetId: e.target.value })}
                  placeholder="เช่น 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setBranchModal({ ...branchModal, isOpen: false })}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSaveBranch}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-xs shadow-md"
              >
                บันทึกสร้างสาขา
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD BRANCH DEVICE ================= */}
      {deviceModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <Laptop className="w-4 h-4 text-amber-400" />
                ออก Device License Key ให้เครื่องใหม่
              </h3>
              <button
                onClick={() => setDeviceModal({ ...deviceModal, isOpen: false })}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 mb-6 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">สาขาที่สังกัด</label>
                <select
                  value={deviceModal.branchId}
                  onChange={(e) => setDeviceModal({ ...deviceModal, branchId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                >
                  {(deviceModal.store?.branches || []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">ชื่อเรียกอุปกรณ์ / จุดประจำการ</label>
                <input
                  type="text"
                  autoFocus
                  value={deviceModal.name}
                  onChange={(e) => setDeviceModal({ ...deviceModal, name: e.target.value })}
                  placeholder="เช่น เครื่องแคชเชียร์ 1, แท็บเล็ตบาริสต้า, จอ KDS"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">ประเภทหน้าที่ (Role)</label>
                <select
                  value={deviceModal.role}
                  onChange={(e) => setDeviceModal({ ...deviceModal, role: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                >
                  <option value="cashier">เครื่องแคชเชียร์หน้าร้าน (Cashier POS)</option>
                  <option value="barista">จอแสดงผลบาร์ชง / จอครัว (KDS Kitchen)</option>
                  <option value="manager">เครื่องผู้จัดการ / แท็บเล็ตตรวจยอด (Manager)</option>
                  <option value="kiosk">จอสั่งอาหารลูกค้า (Self-Order Kiosk)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeviceModal({ ...deviceModal, isOpen: false })}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSaveBranchDevice}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-bold text-xs shadow-md"
              >
                สร้าง Device Key
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CUSTOM CONFIRM MODAL (NO BROWSER POPUP) ================= */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmDialog.variant === 'danger'
                    ? 'bg-rose-500/20 text-rose-400'
                    : 'bg-amber-500/20 text-amber-400'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-100">{confirmDialog.title}</h3>
              </div>
            </div>

            <p className="text-xs text-slate-300 mb-6 leading-relaxed">{confirmDialog.message}</p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
              >
                {confirmDialog.cancelText}
              </button>
              <button
                onClick={() => {
                  if (confirmDialog.onConfirm) confirmDialog.onConfirm();
                  setConfirmDialog({ ...confirmDialog, isOpen: false });
                }}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                  confirmDialog.variant === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                {confirmDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CUSTOM PROMPT / INPUT MODAL (NO BROWSER POPUP) ================= */}
      {promptDialog.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <Laptop className="w-4 h-4 text-amber-400" />
                {promptDialog.title}
              </h3>
              <button
                onClick={() => setPromptDialog({ ...promptDialog, isOpen: false })}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <label className="block text-xs text-slate-300">{promptDialog.label}</label>
              <input
                type="text"
                autoFocus
                value={promptDialog.value}
                onChange={(e) => setPromptDialog({ ...promptDialog, value: e.target.value })}
                placeholder={promptDialog.placeholder}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (promptDialog.onConfirm) promptDialog.onConfirm(promptDialog.value);
                    setPromptDialog({ ...promptDialog, isOpen: false });
                  }
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPromptDialog({ ...promptDialog, isOpen: false })}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  if (promptDialog.onConfirm) promptDialog.onConfirm(promptDialog.value);
                  setPromptDialog({ ...promptDialog, isOpen: false });
                }}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md"
              >
                ยืนยันการเพิ่ม
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT STORE ================= */}
      {isStoreModalOpen && editingStore && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-base text-slate-100">
                {editingStore.storeId ? `ตั้งค่าร้านค้า & ออกสิทธิ์: ${editingStore.storeName}` : 'สร้างร้านค้าใหม่'}
              </h3>
              <button
                onClick={() => {
                  setIsStoreModalOpen(false);
                  setEditingStore(null);
                }}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="space-y-4 py-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">ชื่อร้านค้า (Store Name)</label>
                  <input
                    type="text"
                    value={editingStore.storeName || ''}
                    onChange={(e) => setEditingStore({ ...editingStore, storeName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">URL Slug (เช่น siamtea)</label>
                  <input
                    type="text"
                    value={editingStore.storeSlug || ''}
                    onChange={(e) =>
                      setEditingStore({
                        ...editingStore,
                        storeSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '')
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">กลุ่มโดเมน / แพลตฟอร์ม</label>
                  <select
                    value={editingStore.platform || getStorePlatform(editingStore)}
                    onChange={(e) =>
                      setEditingStore({
                        ...editingStore,
                        platform: e.target.value,
                        edition: e.target.value === 'iampos' ? 'full' : e.target.value
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                  >
                    <option value="imposlite">IAM POS Lite (ร้านเครื่องดื่ม)</option>
                    <option value="iampos">IAM POS Pro (ระบบเต็ม)</option>
                    <option value="hotelth">HotelTH (ระบบโรงแรม PMS)</option>
                    <option value="garageth">GarageTH (ระบบอู่ซ่อมรถ)</option>
                    <option value="gas">GAS Hybrid (Google Apps Script)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">โควต้าอุปกรณ์สูงสุด (เครื่อง)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={editingStore.maxDevices || 3}
                    onChange={(e) => setEditingStore({ ...editingStore, maxDevices: parseInt(e.target.value) || 1 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">วันหมดอายุลิขสิทธิ์ (กำหนดได้อย่างอิสระ)</label>
                  <input
                    type="date"
                    value={(editingStore.expiry || '2028-12-31').slice(0, 10)}
                    onChange={(e) => setEditingStore({ ...editingStore, expiry: `${e.target.value}T23:59:59Z` })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>
              </div>

              {/* Owner Credentials */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <h4 className="font-semibold text-amber-400">บัญชีสำหรับเจ้าของร้านเข้า Backoffice</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Username ร้าน</label>
                    <input
                      type="text"
                      value={editingStore.adminUser || ''}
                      onChange={(e) => setEditingStore({ ...editingStore, adminUser: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Password ร้าน</label>
                    <input
                      type="text"
                      value={editingStore.adminPass || ''}
                      onChange={(e) => setEditingStore({ ...editingStore, adminPass: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* CD-Key */}
              <div>
                <label className="block text-slate-400 mb-1 flex items-center justify-between">
                  <span>Store Owner License Key (CD-Key)</span>
                  <button
                    type="button"
                    onClick={() => setEditingStore({ ...editingStore, ownerKey: generateWindowsCdKey() })}
                    className="text-amber-400 hover:underline"
                  >
                    สุ่ม Key ใหม่
                  </button>
                </label>
                <input
                  type="text"
                  value={editingStore.ownerKey || ''}
                  onChange={(e) => setEditingStore({ ...editingStore, ownerKey: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-300 font-mono tracking-wider"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
              <button
                onClick={() => setIsStoreModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSaveStore}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-bold text-xs shadow-md"
              >
                บันทึกข้อมูล
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD DOMAIN GROUP ================= */}
      {newDomainModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-base text-slate-100">เพิ่มกลุ่มโดเมน & การเชื่อมต่อ API</h3>
              <button onClick={() => setNewDomainModal(false)} className="text-slate-400 text-xs">
                ✕
              </button>
            </div>

            <div className="space-y-4 py-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">ชื่อกลุ่มโดเมน</label>
                <input
                  type="text"
                  value={editingDomain.name}
                  onChange={(e) => setEditingDomain({ ...editingDomain, name: e.target.value })}
                  placeholder="เช่น GarageTH Service หรือ HotelTH PMS"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">ประเภทแพลตฟอร์ม</label>
                <select
                  value={editingDomain.platform}
                  onChange={(e) => setEditingDomain({ ...editingDomain, platform: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                >
                  {PLATFORM_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Primary Domain (URL)</label>
                <input
                  type="text"
                  value={editingDomain.primaryDomain}
                  onChange={(e) => setEditingDomain({ ...editingDomain, primaryDomain: e.target.value })}
                  placeholder="https://garageth.web.app หรือ https://hotelth.web.app"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Aliases (คั่นด้วยจุลภาค ,)</label>
                <input
                  type="text"
                  value={editingDomain.aliases}
                  onChange={(e) => setEditingDomain({ ...editingDomain, aliases: e.target.value })}
                  placeholder="https://brand.com, https://pos.brand.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
              <button
                onClick={() => setNewDomainModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleAddDomainGroup}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                บันทึกโดเมน
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: BROADCAST MESSAGE ================= */}
      {newMessageModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                เขียนข้อความแจ้งเตือนหาร้านค้า
              </h3>
              <button onClick={() => setNewMessageModal(false)} className="text-slate-400 text-xs">
                ✕
              </button>
            </div>

            <div className="space-y-4 py-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">ส่งไปยังร้านค้า</label>
                  <select
                    value={messageForm.targetStoreId}
                    onChange={(e) => setMessageForm({ ...messageForm, targetStoreId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                  >
                    <option value="ALL">ทุกร้านค้า (Broadcast ทั้งหมด)</option>
                    {stores.map((s) => (
                      <option key={s.storeId} value={s.storeId}>
                        {s.storeName} ({s.storeId})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">ระดับความเร่งด่วน</label>
                  <select
                    value={messageForm.priority}
                    onChange={(e) => setMessageForm({ ...messageForm, priority: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                  >
                    <option value="info">ข่าวสารทั่วไป (Info)</option>
                    <option value="warning">แจ้งเตือนต่ออายุ (Warning)</option>
                    <option value="urgent">เร่งด่วน / คีย์หมดอายุ (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">หัวข้อข้อความ</label>
                <input
                  type="text"
                  value={messageForm.title}
                  onChange={(e) => setMessageForm({ ...messageForm, title: e.target.value })}
                  placeholder="เช่น แจ้งเตือนการต่ออายุสิทธิ์ประจำปี หรือ ปิดปรับปรุงระบบ"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">เนื้อหาข้อความ</label>
                <textarea
                  rows={4}
                  value={messageForm.content}
                  onChange={(e) => setMessageForm({ ...messageForm, content: e.target.value })}
                  placeholder="ระบุข้อความที่จะแสดงให้ร้านค้าเห็น..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
              <button
                onClick={() => setNewMessageModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  if (!messageForm.title || !messageForm.content) {
                    showToast('กรุณากรอกหัวข้อและเนื้อหาข้อความ', 'warning');
                    return;
                  }
                  const newMsg = {
                    id: `msg-${Date.now()}`,
                    targetStoreId: messageForm.targetStoreId,
                    targetDomain: messageForm.targetDomain,
                    title: messageForm.title,
                    content: messageForm.content,
                    sender: 'Super Admin',
                    priority: messageForm.priority,
                    createdAt: new Date().toISOString()
                  };
                  const updated = [newMsg, ...storeMessages];
                  setStoreMessages(updated);
                  saveStoredStoreMessages(updated);
                  setNewMessageModal(false);
                  setMessageForm({ targetStoreId: 'ALL', targetDomain: 'ALL', title: '', content: '', priority: 'info' });
                  showToast('ส่งข้อความแจ้งเตือนเรียบร้อยแล้ว', 'success');
                }}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                ส่งข้อความทันที
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
