import {
  Compass,
  HeartHandshake,
  MessageCircle,
  Bell,
  UserRound,
} from 'lucide-react';
import { getCopy } from '../i18n/translations';
import { Locale, MainTab } from '../types/models';

interface BottomNavProps {
  locale: Locale;
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  activityBadge: number;
  unreadChatsCount: number;
  unreadAlertsCount: number;
}

interface NavItem {
  id: MainTab;
  label: string;
  icon: typeof Compass;
  badge?: number;
}

export function BottomNav({
  locale,
  activeTab,
  onChangeTab,
  activityBadge,
  unreadChatsCount,
  unreadAlertsCount,
}: BottomNavProps) {
  const t = getCopy(locale);

  const items: NavItem[] = [
    { id: 'discover', label: t.navDiscover, icon: Compass },
    { id: 'activity', label: t.navActivity, icon: HeartHandshake, badge: activityBadge },
    { id: 'chats', label: t.navChats, icon: MessageCircle, badge: unreadChatsCount },
    { id: 'notifications', label: t.navAlerts, icon: Bell, badge: unreadAlertsCount },
    { id: 'profile', label: t.navProfile, icon: UserRound },
  ];

  return (
    <div className="pointer-events-none absolute bottom-0 inset-x-0 z-30 px-3 pb-[max(0.95rem,env(safe-area-inset-bottom))] sm:pb-6 pt-3 bg-gradient-to-t from-[#F5F6F3] via-[#F5F6F3]/85 to-transparent dark:from-[#0E1713] dark:via-[#0E1713]/85">
      <nav
        aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
        className="pointer-events-auto mx-auto bg-white/92 dark:bg-[#15221C]/92 backdrop-blur-2xl rounded-[28px] p-1.5 shadow-[0_14px_36px_-10px_rgba(10,38,25,0.22)] dark:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.65)] ring-1 ring-black/[0.05] dark:ring-white/10"
      >
        <div className="grid grid-cols-5 items-center gap-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[48px] flex flex-col items-center justify-center rounded-[22px] transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] shadow-[0_6px_16px_-4px_rgba(15,81,50,0.45)] dark:shadow-[0_6px_16px_-4px_rgba(198,161,91,0.35)]'
                    : 'text-[#5C6D64] dark:text-[#96ABA0] hover:text-[#111C17] dark:hover:text-white'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <Icon
                    className="w-[18px] h-[18px]"
                    strokeWidth={isActive ? 2.4 : 1.8}
                    aria-hidden="true"
                  />
                  {Boolean(item.badge && item.badge > 0) && (
                    <span
                      className={`absolute -top-1.5 ${
                        locale === 'ar' ? '-left-2' : '-right-2'
                      } min-w-[15px] h-[15px] px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center tabular-nums ring-2 ${
                        isActive
                          ? 'bg-[#C6A15B] dark:bg-[#0F5132] text-[#082416] dark:text-white ring-[#0F5132] dark:ring-[#C6A15B]'
                          : 'bg-[#C6A15B] text-[#082416] ring-white dark:ring-[#15221C]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[9.5px] font-bold mt-0.5 leading-none whitespace-nowrap truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
