import {
  Heart,
  MessageCircle,
  Eye,
  ShieldCheck,
  Sparkles,
  CheckCheck,
} from 'lucide-react';
import { getCopy } from '../i18n/translations';
import { AppNotification, Locale } from '../types/models';

interface NotificationsTabProps {
  locale: Locale;
  notifications: AppNotification[];
  onOpenNotification: (notification: AppNotification) => void;
  onMarkAllRead: () => void;
}

export function NotificationsTab({
  locale,
  notifications,
  onOpenNotification,
  onMarkAllRead,
}: NotificationsTabProps) {
  const t = getCopy(locale);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'match':
        return <Sparkles className="w-4 h-4 text-[#C6A15B]" />;
      case 'like':
        return <Heart className="w-4 h-4 text-[#0F5132] dark:text-[#8EE0B5]" fill="currentColor" />;
      case 'message':
        return <MessageCircle className="w-4 h-4 text-[#0F5132] dark:text-[#8EE0B5]" />;
      case 'visit':
        return <Eye className="w-4 h-4 text-[#9B7936] dark:text-[#E2C68A]" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-[#0F5132] dark:text-[#E2C68A]" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F3] dark:bg-[#0E1713]">
      <header className="shrink-0 bg-[#F5F6F3]/92 dark:bg-[#0E1713]/92 backdrop-blur-xl px-4 pt-3 pb-2.5 flex items-center justify-between gap-2 z-20">
        <h1 className="text-[24px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] leading-tight">
          {t.alertsTitle}
        </h1>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-[11px] font-bold text-[#0F5132] dark:text-[#E2C68A] flex items-center gap-1 hover:underline cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>{t.markAllRead}</span>
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-1 pb-28 space-y-2.5">
        {notifications.length === 0 ? (
          <div className="card-elevated rounded-[28px] p-10 text-center space-y-2 mt-3">
            <p className="text-base font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
              {t.noAlertsTitle}
            </p>
            <p className="text-xs text-[#6C7C74] dark:text-[#8FA499] leading-6">
              {t.noAlertsDesc}
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onOpenNotification(n)}
              className={`w-full text-start card-elevated rounded-[24px] p-4 flex items-start gap-3 transition-all cursor-pointer animate-card-enter ${
                !n.isRead ? 'ring-1 ring-[#0F5132]/20 dark:ring-[#C6A15B]/35' : 'opacity-85'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-[#F0F3F0] dark:bg-[#1C2D25] flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] leading-snug">
                    {locale === 'ar' ? n.titleAr : n.titleEn}
                  </p>
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#C6A15B] shrink-0 mt-1.5" />
                  )}
                </div>
                <p className="text-xs text-[#4D5E55] dark:text-[#B9C8BF] leading-5">
                  {locale === 'ar' ? n.bodyAr : n.bodyEn}
                </p>
                <p className="text-[10.5px] text-[#7A8A82] pt-0.5">
                  {locale === 'ar' ? n.timeAr : n.timeEn}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
