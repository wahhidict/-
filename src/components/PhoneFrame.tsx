import { ReactNode } from 'react';
import {
  Wifi,
  BatteryFull,
  SignalHigh,
  RotateCcw,
  ShieldCheck,
  User,
  Code2,
  Sun,
  Moon,
  Globe,
} from 'lucide-react';
import { ASSETS } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import { Locale, ThemeMode, UserRole } from '../types/models';
import { MawaddaLogo } from './MawaddaLogo';

interface PhoneFrameProps {
  children: ReactNode;
  locale: Locale;
  theme: ThemeMode;
  isAuthenticated: boolean;
  role: UserRole;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
  onQuickSwitchRole: (role: UserRole) => void;
  onResetDemo: () => void;
  onOpenExport: () => void;
  onReturnToOnboarding: () => void;
  isDarkStatus?: boolean;
}

export function PhoneFrame({
  children,
  locale,
  theme,
  isAuthenticated,
  role,
  onToggleLocale,
  onToggleTheme,
  onQuickSwitchRole,
  onResetDemo,
  onOpenExport,
  onReturnToOnboarding,
  isDarkStatus = false,
}: PhoneFrameProps) {
  const t = getCopy(locale);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#E8ECE9] dark:bg-[#080E0B] flex items-center justify-center sm:py-5 sm:px-6 lg:px-10 transition-colors duration-300">
      {/* Subtle architectural stage backdrop */}
      <div className="pointer-events-none fixed inset-0 hidden sm:block" aria-hidden="true">
        <img
          src={ASSETS.desktopBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-30 dark:opacity-10"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.88)_0%,rgba(229,235,231,0.92)_60%,rgba(208,220,213,0.95)_100%)] dark:bg-[radial-gradient(circle_at_50%_35%,rgba(20,42,32,0.75)_0%,rgba(9,16,13,0.96)_62%,rgba(6,11,9,0.99)_100%)]" />
      </div>

      <div className="relative z-10 w-full max-w-[1160px] flex flex-col lg:flex-row items-center justify-center gap-12 xl:gap-20">
        {/* Desktop Controls Rail */}
        <aside
          className={`hidden lg:flex flex-col w-[280px] space-y-7 shrink-0 ${
            locale === 'ar' ? 'text-right' : 'text-left'
          }`}
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#15221C] shadow-[0_8px_24px_-8px_rgba(15,81,50,0.22)] flex items-center justify-center ring-1 ring-black/[0.04] dark:ring-white/10">
                <MawaddaLogo
                  size={30}
                  primaryColor={theme === 'dark' ? '#E2C68A' : '#0F5132'}
                  accentColor="#C6A15B"
                />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-[#0A3B24] dark:text-[#EEF3F0] leading-none tracking-tight">
                  {t.brandName}
                </h1>
                <p className="text-xs text-[#64746C] dark:text-[#8DA196] mt-1 font-semibold">
                  {t.brandSub} · {t.tagline}
                </p>
              </div>
            </div>

            <p className="text-[13.5px] leading-7 text-[#34463D] dark:text-[#B9C8BF]">
              {t.onboardingDesc}
            </p>
          </div>

          <div className="space-y-2.5">
            {/* Language & Theme Toggle Row */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleLocale}
                className="min-h-[42px] px-3 rounded-2xl bg-white/90 dark:bg-[#15221C] text-[#111C17] dark:text-[#EEF3F0] ring-1 ring-black/[0.06] dark:ring-white/10 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white dark:hover:bg-[#1C2D25] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#0F5132] dark:text-[#E2C68A]" />
                <span>{locale === 'ar' ? 'English' : 'العربية'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[42px] px-3 rounded-2xl bg-white/90 dark:bg-[#15221C] text-[#111C17] dark:text-[#EEF3F0] ring-1 ring-black/[0.06] dark:ring-white/10 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white dark:hover:bg-[#1C2D25] transition-colors cursor-pointer"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#0F5132]" />
                    <span>{t.darkMode}</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#E2C68A]" />
                    <span>{t.lightMode}</span>
                  </>
                )}
              </button>
            </div>

            {/* Role Switcher */}
            <div className="bg-white/85 dark:bg-[#15221C] p-1.5 rounded-2xl shadow-[0_4px_20px_-8px_rgba(10,38,25,0.1)] ring-1 ring-black/[0.04] dark:ring-white/10 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => onQuickSwitchRole('user')}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isAuthenticated && role === 'user'
                    ? 'bg-[#0F5132] text-white shadow-sm'
                    : 'text-[#3D4D45] dark:text-[#B9C8BF] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{locale === 'ar' ? 'المستخدم' : 'User'}</span>
              </button>

              <button
                type="button"
                onClick={() => onQuickSwitchRole('admin')}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isAuthenticated && role === 'admin'
                    ? 'bg-[#0F5132] text-white shadow-sm'
                    : 'text-[#3D4D45] dark:text-[#B9C8BF] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{locale === 'ar' ? 'الإدارة' : 'Admin'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenExport}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#0C261A] dark:bg-[#C6A15B] hover:bg-[#081B12] dark:hover:bg-[#D5B26E] text-[#F1DBA9] dark:text-[#082416] text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_24px_-10px_rgba(9,32,21,0.5)] transition-all cursor-pointer"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.exportCta}</span>
            </button>

            <div className="flex items-center justify-between pt-1 px-1">
              <button
                type="button"
                onClick={onReturnToOnboarding}
                className="text-xs font-semibold text-[#4A5B52] dark:text-[#9CB0A5] hover:text-[#0F5132] dark:hover:text-[#E2C68A] transition-colors cursor-pointer"
              >
                {t.welcomeScreen}
              </button>
              <span className="text-[#CBD4CE] dark:text-[#33463C]" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onResetDemo}
                className="text-xs font-semibold text-[#4A5B52] dark:text-[#9CB0A5] hover:text-[#0F5132] dark:hover:text-[#E2C68A] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.resetDemo}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Titanium Mobile Phone Frame */}
        <div className="relative w-full sm:w-[400px] h-[100dvh] sm:h-[844px] sm:max-h-[93vh] shrink-0">
          <div className="hidden sm:block absolute -inset-[10px] rounded-[56px] bg-gradient-to-b from-[#3A3F3C] via-[#121614] to-[#262B28] shadow-[0_40px_90px_-22px_rgba(9,43,27,0.45),0_12px_28px_-10px_rgba(0,0,0,0.35)] ring-1 ring-white/25 pointer-events-none">
            <div className="absolute inset-[1px] rounded-[55px] ring-1 ring-black/60 pointer-events-none" />
            <span className="absolute top-[118px] -right-[2.5px] w-[2.5px] h-14 rounded-l bg-[#444A47]" />
            <span className="absolute top-[188px] -right-[2.5px] w-[2.5px] h-14 rounded-l bg-[#444A47]" />
            <span className="absolute top-[150px] -left-[2.5px] w-[2.5px] h-[76px] rounded-r bg-[#444A47]" />
          </div>

          <div
            id="phone-screen"
            className="relative w-full h-full bg-[#F5F6F3] dark:bg-[#0E1713] sm:rounded-[46px] overflow-hidden flex flex-col sm:ring-1 sm:ring-black/40 transition-colors duration-300"
          >
            {/* Dynamic Island & Status Bar */}
            <div
              className={`hidden sm:flex items-center justify-between px-7 pt-3.5 pb-1.5 text-[12px] font-bold shrink-0 z-40 transition-colors duration-300 ${
                isDarkStatus
                  ? 'text-white absolute top-0 inset-x-0 bg-transparent'
                  : 'text-[#111C17] dark:text-[#EEF3F0] bg-[#F5F6F3]/90 dark:bg-[#0E1713]/90 backdrop-blur-xl'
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

            <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
              {children}
            </div>

            {/* Home Indicator */}
            <div
              className="hidden sm:flex items-center justify-center py-2 shrink-0 pointer-events-none z-40 absolute bottom-0 inset-x-0"
              aria-hidden="true"
            >
              <span
                className={`w-[126px] h-[4.5px] rounded-full transition-colors ${
                  isDarkStatus
                    ? 'bg-white/55'
                    : 'bg-[#111C17]/22 dark:bg-white/30'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
