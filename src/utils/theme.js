// Theme Manager: Dark / Light / Pastel Palettes / Auto (Time-based)

export const THEME_STORAGE_KEY = 'neon_boba_theme_pref_v2';

export const THEME_CONFIGS = {
  'dark': {
    accentColor: '#F59E0B',
    accentGradient: 'linear-gradient(110deg, #b45309 0%, #f59e0b 25%, #fef08a 50%, #ea580c 75%, #b45309 100%)',
    bgMain: '#0B0D13',
    bgHeader: '#131722',
    bgSurface: '#131722',
    bgCard: '#161B28',
    borderSubtle: '#242B3D',
    textPrimary: '#F3F4F6',
    textSecondary: '#9CA3AF'
  },
  'light': {
    accentColor: '#F59E0B',
    accentGradient: 'linear-gradient(110deg, #b45309 0%, #f59e0b 25%, #fef08a 50%, #ea580c 75%, #b45309 100%)',
    bgMain: '#F8FAFC',
    bgHeader: '#FFFFFF',
    bgSurface: '#FFFFFF',
    bgCard: '#FFFFFF',
    borderSubtle: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#64748B'
  },
  'pastel-matcha': {
    accentColor: '#059669',
    accentGradient: 'linear-gradient(110deg, #059669 0%, #10b981 30%, #a7f3d0 50%, #0d9488 70%, #059669 100%)',
    bgMain: '#EBF5EF',
    bgHeader: '#DDF0E4',
    bgSurface: '#F5FAF7',
    bgCard: '#F4F9F6',
    borderSubtle: '#C3E5D0',
    textPrimary: '#123824',
    textSecondary: '#3D6A50'
  },
  'pastel-peach': {
    accentColor: '#E11D48',
    accentGradient: 'linear-gradient(110deg, #e11d48 0%, #fb7185 35%, #ffe4e6 50%, #f43f5e 70%, #e11d48 100%)',
    bgMain: '#FEECEE',
    bgHeader: '#FEDCE0',
    bgSurface: '#FFF5F6',
    bgCard: '#FFF5F6',
    borderSubtle: '#FBC5CD',
    textPrimary: '#45121A',
    textSecondary: '#7F3742'
  },
  'pastel-milktea': {
    accentColor: '#D97706',
    accentGradient: 'linear-gradient(110deg, #92400e 0%, #d97706 25%, #fde68a 50%, #b45309 75%, #92400e 100%)',
    bgMain: '#F5EDE1',
    bgHeader: '#EEDFCB',
    bgSurface: '#FAF5ED',
    bgCard: '#FAF5ED',
    borderSubtle: '#DCC3A3',
    textPrimary: '#38200F',
    textSecondary: '#6F4E34'
  },
  'pastel-taro': {
    accentColor: '#7C3AED',
    accentGradient: 'linear-gradient(110deg, #6d28d9 0%, #9333ea 25%, #f5d0fe 50%, #7c3aed 75%, #6d28d9 100%)',
    bgMain: '#F3EBFC',
    bgHeader: '#E9DCF8',
    bgSurface: '#FAF5FE',
    bgCard: '#FAF5FE',
    borderSubtle: '#D5B8F6',
    textPrimary: '#28114E',
    textSecondary: '#5B3F8A'
  },
  'pastel-ocean': {
    accentColor: '#0284C7',
    accentGradient: 'linear-gradient(110deg, #0284c7 0%, #38bdf8 30%, #e0f2fe 50%, #0284c7 70%, #0369a1 100%)',
    bgMain: '#E5F3FD',
    bgHeader: '#D3EAFB',
    bgSurface: '#F2F8FE',
    bgCard: '#F2F8FE',
    borderSubtle: '#ADD6F7',
    textPrimary: '#073856',
    textSecondary: '#276288'
  }
};

export const THEME_PRESETS = [
  { id: 'dark', name: 'Onyx Dark', desc: 'ดาร์กโหมดพรีเมียม สไตล์คาเฟ่หรู', icon: 'Moon', badge: 'Dark', color: '#0B0D13', isDark: true },
  { id: 'light', name: 'Minimal White', desc: 'ขาวสว่าง คลีน มินิมอล', icon: 'Sun', badge: 'Light', color: '#FFFFFF', isDark: false },
  { id: 'pastel-matcha', name: 'Pastel Matcha', desc: 'มัทฉะ & เซจ กรีนที สบายตา', icon: 'Sparkles', badge: 'Pastel', color: '#EBF5EF', isDark: false },
  { id: 'pastel-peach', name: 'Pastel Peach', desc: 'ซากุระ & พีช หวานละมุน', icon: 'Sparkles', badge: 'Pastel', color: '#FEECEE', isDark: false },
  { id: 'pastel-milktea', name: 'Pastel Milk Tea', desc: 'ชานม & วอร์มคาราเมล อบอุ่น', icon: 'Sparkles', badge: 'Pastel', color: '#F5EDE1', isDark: false },
  { id: 'pastel-taro', name: 'Pastel Taro', desc: 'เผือก & ลาเวนเดอร์ หรูหวาน', icon: 'Sparkles', badge: 'Pastel', color: '#F3EBFC', isDark: false },
  { id: 'pastel-ocean', name: 'Pastel Sky', desc: 'สกายบลู & ซีฟอง สดชื่น', icon: 'Sparkles', badge: 'Pastel', color: '#E5F3FD', isDark: false },
  { id: 'auto', name: 'Auto (ตามเวลา)', desc: 'กลางวันสว่าง / กลางคืนมืด (06:00-18:00)', icon: 'Clock3', badge: 'Auto', color: '#8B5CF6', isDark: null }
];

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && THEME_PRESETS.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {}
  return 'dark'; // default
}

export function isAutoDark() {
  const hour = new Date().getHours();
  // 06:00 to 17:59 is Daytime (Light Mode)
  // 18:00 to 05:59 is Nighttime (Dark Mode)
  return hour >= 18 || hour < 6;
}

export function applyTheme(theme) {
  let effectiveTheme = theme;
  let effectiveIsDark = false;

  if (theme === 'auto') {
    effectiveIsDark = isAutoDark();
    effectiveTheme = effectiveIsDark ? 'dark' : 'light';
  } else if (theme === 'dark') {
    effectiveIsDark = true;
  } else {
    effectiveIsDark = false;
  }

  const root = document.documentElement;
  const body = document.body;

  // Apply theme tokens directly to root inline style
  const cfg = THEME_CONFIGS[effectiveTheme] || THEME_CONFIGS['dark'];
  if (cfg && root) {
    root.style.setProperty('--accent-color', cfg.accentColor);
    root.style.setProperty('--accent-gradient', cfg.accentGradient);
    // Convert hex to rgb for rgba(var(--accent-rgb), alpha)
    const cleanHex = (cfg.accentColor || '#F59E0B').replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16) || 245;
    const g = parseInt(cleanHex.substring(2, 4), 16) || 158;
    const b = parseInt(cleanHex.substring(4, 6), 16) || 11;
    root.style.setProperty('--accent-rgb', `${r}, ${g}, ${b}`);

    root.style.setProperty('--bg-main', cfg.bgMain);
    root.style.setProperty('--bg-header', cfg.bgHeader);
    root.style.setProperty('--bg-surface', cfg.bgSurface);
    root.style.setProperty('--bg-card', cfg.bgCard);
    root.style.setProperty('--border-subtle', cfg.borderSubtle);
    root.style.setProperty('--text-primary', cfg.textPrimary);
    root.style.setProperty('--text-secondary', cfg.textSecondary);
  }

  // Set data-theme on html and body
  root.setAttribute('data-theme', effectiveTheme);
  if (body) {
    body.setAttribute('data-theme', effectiveTheme);
  }

  // Manage dark class for Tailwind
  if (effectiveIsDark) {
    root.classList.add('dark');
    root.classList.remove('light');
    if (body) {
      body.classList.add('dark');
      body.classList.remove('light');
    }
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    if (body) {
      body.classList.remove('dark');
      body.classList.add('light');
    }
  }

  // Manage theme-* classes
  root.classList.forEach((cls) => {
    if (cls.startsWith('theme-')) {
      root.classList.remove(cls);
    }
  });
  root.classList.add(`theme-${effectiveTheme}`);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme, effectiveTheme, effectiveIsDark } }));
  } catch {}

  return effectiveIsDark;
}
