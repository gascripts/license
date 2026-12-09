import React from 'react';
import { RefreshCw, AlertCircle, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[IAM POS ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    try {
      localStorage.removeItem('iampos_user_role');
      localStorage.removeItem('neon_boba_portal_mode');
    } catch {}
    window.location.href = window.location.pathname;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 bg-[#0B0D13] text-[#F3F4F6] font-['Prompt',sans-serif]">
          <div className="max-w-md w-full bg-[#161B2B] border border-[#2A344A] rounded-3xl p-6 text-center space-y-4 shadow-2xl animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-black text-amber-400">ระบบพบข้อผิดพลาดชั่วคราว</h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {this.state.error?.message || 'ไม่สามารถโหลดหน้าจอนี้ได้ กรุณารีเฟรชเพื่อลองใหม่อีกครั้ง'}
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={this.handleReload}
                className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>รีโหลดหน้าเว็บ</span>
              </button>
              <button
                onClick={this.handleReset}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>หน้าหลัก</span>
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
