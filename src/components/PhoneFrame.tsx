import { ReactNode } from 'react';
import { Wifi, BatteryFull, SignalHigh, RotateCcw, ShieldCheck, User, Code2 } from 'lucide-react';
import { ASSETS } from '../data/mockData';
import { UserRole } from '../types/models';
import { MithaqLogo } from './MithaqLogo';

interface PhoneFrameProps {
  children: ReactNode;
  isAuthenticated: boolean;
  role: UserRole;
  onQuickSwitchRole: (role: UserRole) => void;
  onResetDemo: () => void;
  onOpenExport: () => void;
  onReturnToOnboarding: () => void;
  isDarkStatus?: boolean;
}

export function PhoneFrame({
  children,
  isAuthenticated,
  role,
  onQuickSwitchRole,
  onResetDemo,
  onOpenExport,
  onReturnToOnboarding,
  isDarkStatus = false,
}: PhoneFrameProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#E9ECE8] flex items-center justify-center sm:py-5 sm:px-6 lg:px-10">
      {/* Calm architectural porcelain & geometric relief backdrop on desktop */}
      <div
        className="pointer-events-none fixed inset-0 hidden sm:block"
        aria-hidden="true"
      >
        <img
          src={ASSETS.desktopBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.88)_0%,rgba(229,235,231,0.92)_60%,rgba(208,220,213,0.94)_100%)]" />
      </div>

      {/* Main Showcase Stage */}
      <div className="relative z-10 w-full max-w-[1160px] flex flex-col lg:flex-row items-center justify-center gap-12 xl:gap-20">
        {/* Refined Editorial Brand & Quick Demo Rail (Desktop) */}
        <aside className="hidden lg:flex flex-col w-[270px] text-right space-y-8 shrink-0">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white shadow-[0_8px_24px_-8px_rgba(15,81,50,0.18)] flex items-center justify-center">
                <MithaqLogo size={30} />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-[#0A3B24] leading-none tracking-tight">
                  ميثاق
                </h1>
                <p className="text-xs text-[#64746C] mt-1 font-medium">Mithaq Matchmaking</p>
              </div>
            </div>

            <p className="text-[14px] leading-7 text-[#34463D] font-normal">
              تجربة زواج شرعي بمعايير عالمية: تصميم هادئ يقدّر الخصوصية، مطابقة ذكية حسب القيم، ومحادثات مقيدة لا تبدأ إلا بالقبول المتبادل.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-[0_4px_20px_-8px_rgba(10,38,25,0.1)] grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => onQuickSwitchRole('user')}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isAuthenticated && role === 'user'
                    ? 'bg-[#0F5132] text-white shadow-sm'
                    : 'text-[#3D4D45] hover:bg-black/[0.04]'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>المستخدم</span>
              </button>

              <button
                type="button"
                onClick={() => onQuickSwitchRole('admin')}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isAuthenticated && role === 'admin'
                    ? 'bg-[#0F5132] text-white shadow-sm'
                    : 'text-[#3D4D45] hover:bg-black/[0.04]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>الإدارة</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenExport}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#0C261A] hover:bg-[#081B12] text-[#F1DBA9] text-xs font-bold flex items-center justify-center gap-2 shadow-[0_8px_24px_-10px_rgba(9,32,21,0.5)] transition-all cursor-pointer"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>تصدير مخطط Flutter و Supabase</span>
            </button>

            <div className="flex items-center justify-between pt-1 px-1">
              <button
                type="button"
                onClick={onReturnToOnboarding}
                className="text-xs font-semibold text-[#4A5B52] hover:text-[#0F5132] transition-colors cursor-pointer"
              >
                شاشة الترحيب
              </button>
              <span className="text-[#CBD4CE]" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onResetDemo}
                className="text-xs font-semibold text-[#4A5B52] hover:text-[#0F5132] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة الضبط</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Flagship Titanium iPhone 16 Pro Frame */}
        <div className="relative w-full sm:w-[396px] h-[100dvh] sm:h-[836px] sm:max-h-[93vh] shrink-0">
          {/* Outer Titanium Bezel with Specular Metallic Edge */}
          <div className="hidden sm:block absolute -inset-[10px] rounded-[56px] bg-gradient-to-b from-[#3A3F3C] via-[#121614] to-[#262B28] shadow-[0_40px_90px_-22px_rgba(9,43,27,0.42),0_12px_28px_-10px_rgba(0,0,0,0.28)] ring-1 ring-white/25 pointer-events-none">
            <div className="absolute inset-[1px] rounded-[55px] ring-1 ring-black/60 pointer-events-none" />
            {/* Side physical buttons */}
            <span className="absolute top-[118px] -right-[2.5px] w-[2.5px] h-14 rounded-l bg-[#444A47]" />
            <span className="absolute top-[188px] -right-[2.5px] w-[2.5px] h-14 rounded-l bg-[#444A47]" />
            <span className="absolute top-[150px] -left-[2.5px] w-[2.5px] h-[76px] rounded-r bg-[#444A47]" />
          </div>

          {/* Screen Glass Surface */}
          <div
            id="phone-screen"
            className="relative w-full h-full bg-[#F5F6F4] sm:rounded-[46px] overflow-hidden flex flex-col sm:ring-1 sm:ring-black/40"
          >
            {/* Dynamic Island & Status Bar (Always crisp overlay) */}
            <div
              className={`hidden sm:flex items-center justify-between px-7 pt-3.5 pb-1.5 text-[12px] font-bold shrink-0 z-40 transition-colors duration-300 ${
                isDarkStatus
                  ? 'text-white absolute top-0 inset-x-0 bg-transparent'
                  : 'text-[#111C17] bg-[#F5F6F4]/90 backdrop-blur-xl'
              }`}
              dir="ltr"
            >
              <span className="tabular-nums tracking-tight w-12">9:41</span>
              <div className="w-[104px] h-[27px] rounded-full bg-[#070908] flex items-center justify-end px-2.5 shadow-inner">
                <span className="w-2.5 h-2.5 rounded-full bg-[#182620] ring-1 ring-[#2B3E36]" />
              </div>
              <div className="flex items-center gap-1.5 w-12 justify-end">
                <SignalHigh className="w-3.5 h-3.5" aria-hidden="true" />
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                <BatteryFull className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
            </div>

            {/* Active App Content */}
            <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
              {children}
            </div>

            {/* iOS Home Indicator Pill */}
            <div
              className="hidden sm:flex items-center justify-center py-2 shrink-0 pointer-events-none z-40 absolute bottom-0 inset-x-0"
              aria-hidden="true"
            >
              <span
                className={`w-[126px] h-[4.5px] rounded-full transition-colors ${
                  isDarkStatus ? 'bg-white/55' : 'bg-[#111C17]/22'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
