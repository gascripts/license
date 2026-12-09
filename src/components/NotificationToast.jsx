import React from 'react';
import { Bell, CheckCircle, AlertTriangle, MessageSquare, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function NotificationToast() {
  const { notification, triggerNotification } = useApp();

  if (!notification) return null;

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-[#10B981]" />;
      case 'alert':
        return <AlertTriangle className="w-5 h-5 text-[#EF4444]" />;
      case 'chat':
        return <MessageSquare className="w-5 h-5 text-[#8B5CF6]" />;
      default:
        return <Bell className="w-5 h-5 text-[#F59E0B]" />;
    }
  };

  const getBorderColor = () => {
    switch (notification.type) {
      case 'success':
        return 'border-[#10B981] shadow-[#10B981]/20';
      case 'alert':
        return 'border-[#EF4444] shadow-[#EF4444]/20';
      case 'chat':
        return 'border-[#8B5CF6] shadow-[#8B5CF6]/20';
      default:
        return 'border-[#F59E0B] shadow-[#F59E0B]/20';
    }
  };

  return (
    <div className="fixed top-20 right-6 z-50 animate-in slide-in-from-top-4 fade-in duration-200">
      <div
        className={`bg-[#161B28] dark:bg-[#161B28] light:bg-white text-white dark:text-white light:text-slate-900 border ${getBorderColor()} rounded-2xl p-4 shadow-2xl flex items-start gap-3.5 max-w-sm backdrop-blur-md`}
      >
        <div className="p-2 rounded-xl bg-black/20 shrink-0 mt-0.5">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0 pr-2">
          <h4 className="font-bold text-sm leading-snug">{notification.title}</h4>
          <p className="text-xs text-[#9CA3AF] dark:text-[#9CA3AF] light:text-slate-600 mt-1 line-clamp-2">
            {notification.message}
          </p>
        </div>
        <button
          onClick={() => triggerNotification('', '', 'dismiss')}
          className="text-[#9CA3AF] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
