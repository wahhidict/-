import { Compass, HeartHandshake, MessageCircle, UserRound } from 'lucide-react';
import { MainTab } from '../types/models';

interface BottomNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  incomingRequestsCount: number;
  unreadChatsCount: number;
}

interface NavItem {
  id: MainTab;
  label: string;
  icon: typeof Compass;
  badge?: number;
}

export function BottomNav({
  activeTab,
  onChangeTab,
  incomingRequestsCount,
  unreadChatsCount,
}: BottomNavProps) {
  const items: NavItem[] = [
    { id: 'discover', label: 'استكشاف', icon: Compass },
    {
      id: 'requests',
      label: 'الطلبات',
      icon: HeartHandshake,
      badge: incomingRequestsCount,
    },
    {
      id: 'chats',
      label: 'المحادثات',
      icon: MessageCircle,
      badge: unreadChatsCount,
    },
    { id: 'profile', label: 'حسابي', icon: UserRound },
  ];

  return (
    <div className="pointer-events-none absolute bottom-0 inset-x-0 z-30 px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] sm:pb-6 pt-3 bg-gradient-to-t from-[#F5F6F4] via-[#F5F6F4]/85 to-transparent">
      <nav
        aria-label="التنقل الرئيسي"
        className="pointer-events-auto mx-auto bg-white/90 backdrop-blur-2xl rounded-[28px] p-1.5 shadow-[0_14px_36px_-10px_rgba(10,38,25,0.2),0_2px_8px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04]"
      >
        <div className="grid grid-cols-4 items-center gap-1">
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
                    ? 'bg-[#0F5132] text-white shadow-[0_6px_16px_-4px_rgba(15,81,50,0.45)]'
                    : 'text-[#5C6D64] hover:text-[#111C17] hover:bg-black/[0.03]'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <Icon
                    className="w-[19px] h-[19px]"
                    strokeWidth={isActive ? 2.3 : 1.8}
                    aria-hidden="true"
                  />
                  {Boolean(item.badge && item.badge > 0) && (
                    <span
                      className={`absolute -top-1.5 -left-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[9.5px] font-bold flex items-center justify-center tabular-nums ring-2 ${
                        isActive
                          ? 'bg-[#C5A059] text-[#092719] ring-[#0F5132]'
                          : 'bg-[#C5A059] text-white ring-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-0.5 leading-none whitespace-nowrap">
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
