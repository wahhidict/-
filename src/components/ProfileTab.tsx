import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Code2,
  EyeOff,
  Eye,
  LogOut,
  Save,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  Volume2,
  CheckCheck,
  Globe,
  Moon,
  Sun,
  Ban,
} from 'lucide-react';
import { CITIES, EDUCATION_LABELS } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import {
  EducationLevel,
  Locale,
  PrivacySettings,
  ThemeMode,
  UserProfile,
} from '../types/models';
import { AvatarView } from './AvatarView';

interface ProfileTabProps {
  locale: Locale;
  theme: ThemeMode;
  currentUser: UserProfile;
  blockedUsers: UserProfile[];
  privacy: PrivacySettings;
  onUpdatePrivacy: (next: PrivacySettings) => void;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  onUnblockUser: (userId: string) => void;
  onOpenExportModal: () => void;
  onSwitchToAdmin: () => void;
  onLogout: () => void;
}

export function ProfileTab({
  locale,
  theme,
  currentUser,
  blockedUsers,
  privacy,
  onUpdatePrivacy,
  onToggleLocale,
  onToggleTheme,
  onUpdateProfile,
  onUnblockUser,
  onOpenExportModal,
  onSwitchToAdmin,
  onLogout,
}: ProfileTabProps) {
  const t = getCopy(locale);
  const [form, setForm] = useState<UserProfile>(currentUser);
  const ChevronDir = locale === 'ar' ? ChevronLeft : ChevronRight;

  useEffect(() => {
    setForm(currentUser);
  }, [currentUser]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(form);
  };

  const displayName = locale === 'ar' ? form.fullNameAr : form.fullNameEn;
  const displayProf = locale === 'ar' ? form.professionAr : form.professionEn;
  const displayCity = locale === 'ar' ? form.cityAr : form.cityEn;

  const ToggleRow = ({
    label,
    checked,
    icon,
    onToggle,
  }: {
    label: string;
    checked: boolean;
    icon: React.ReactNode;
    onToggle: () => void;
  }) => (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-[#EFF2EF] dark:bg-[#1C2D25] text-[#0F5132] dark:text-[#E2C68A] flex items-center justify-center shrink-0">
          {icon}
        </div>
        <span className="text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]">{label}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer flex items-center ${
          checked
            ? 'bg-[#0F5132] dark:bg-[#C6A15B] justify-start'
            : 'bg-[#CED6D1] dark:bg-[#2A3B32] justify-end'
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
      </button>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F3] dark:bg-[#0E1713]">
      <header className="shrink-0 bg-[#F5F6F3]/92 dark:bg-[#0E1713]/92 backdrop-blur-xl px-4 pt-3 pb-2 z-20">
        <h1 className="text-[24px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] leading-tight">
          {t.profileTitle}
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-2 pb-28 space-y-4">
        {/* Identity Hero */}
        <section className="card-elevated rounded-[30px] p-5 text-center space-y-3">
          <div className="mx-auto w-fit p-1 rounded-full bg-gradient-to-tr from-[#C6A15B] via-[#0F5132] to-[#C6A15B]">
            <AvatarView
              initials={form.displayInitials}
              name={displayName}
              avatarUrl={form.avatarUrl}
              tone={form.avatarTone}
              blurred={form.photoBlurred}
              size="xl"
              showBlurIndicator
              className="ring-[3px] ring-white dark:ring-[#15221C]"
            />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center justify-center gap-1.5">
              <h2 className="text-xl font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
                {displayName}
              </h2>
              <BadgeCheck className="w-5 h-5 text-[#E2C68A]" fill="#0F5132" />
            </div>
            <p className="text-xs text-[#6C7C74] dark:text-[#8FA499]">
              {displayProf} · {displayCity}
            </p>
          </div>
        </section>

        {/* Appearance & Language */}
        <section className="card-elevated rounded-[26px] p-4 space-y-3">
          <h2 className="text-xs font-extrabold text-[#6C7C74] dark:text-[#8FA499]">
            {t.appearance}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleLocale}
              className="min-h-[44px] px-3 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-xs font-bold text-[#111C17] dark:text-[#EEF3F0] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#0F5132] dark:text-[#E2C68A]" />
              <span>{locale === 'ar' ? 'English (LTR)' : 'العربية (RTL)'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[44px] px-3 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-xs font-bold text-[#111C17] dark:text-[#EEF3F0] flex items-center justify-center gap-2 cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 text-[#0F5132]" />
                  <span>{t.darkMode}</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-[#E2C68A]" />
                  <span>{t.lightMode}</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Export & Supabase RLS Fix Card */}
        <section className="rounded-[28px] p-5 bg-gradient-to-br from-[#0F5132] via-[#0B3D26] to-[#072617] text-white shadow-[0_16px_34px_-14px_rgba(9,43,27,0.6)] space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/12 flex items-center justify-center shrink-0 text-[#E2C68A]">
              <Code2 className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <h2 className="text-sm font-extrabold">{t.exportTitle}</h2>
              <p className="text-[11px] leading-5 text-white/80">{t.exportDesc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="w-full min-h-[44px] px-4 rounded-2xl bg-[#C6A15B] hover:bg-[#D4B16C] text-[#082416] text-xs font-extrabold flex items-center justify-between cursor-pointer"
          >
            <span>{t.exportCta}</span>
            <ChevronDir className="w-4 h-4" />
          </button>
        </section>

        {/* Privacy & Controls */}
        <section className="card-elevated rounded-[26px] p-4 divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          <h2 className="text-xs font-extrabold text-[#6C7C74] dark:text-[#8FA499] pb-2">
            {t.privacySettings}
          </h2>
          <ToggleRow
            label={t.blurMyPhoto}
            checked={form.photoBlurred}
            icon={form.photoBlurred ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            onToggle={() => {
              const updated = { ...form, photoBlurred: !form.photoBlurred };
              setForm(updated);
              onUpdateProfile(updated);
            }}
          />
          <ToggleRow
            label={t.soundEffects}
            checked={privacy.soundEnabled}
            icon={<Volume2 className="w-4 h-4" />}
            onToggle={() => onUpdatePrivacy({ ...privacy, soundEnabled: !privacy.soundEnabled })}
          />
          <ToggleRow
            label={t.readReceipts}
            checked={privacy.readReceipts}
            icon={<CheckCheck className="w-4 h-4" />}
            onToggle={() => onUpdatePrivacy({ ...privacy, readReceipts: !privacy.readReceipts })}
          />
          <ToggleRow
            label={t.onlineStatus}
            checked={privacy.showOnlineStatus}
            icon={<Eye className="w-4 h-4" />}
            onToggle={() =>
              onUpdatePrivacy({ ...privacy, showOnlineStatus: !privacy.showOnlineStatus })
            }
          />
        </section>

        {/* Blocked Users Manager (Block / Unblock) */}
        <section className="card-elevated rounded-[26px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold text-[#6C7C74] dark:text-[#8FA499] flex items-center gap-1.5">
              <Ban className="w-3.5 h-3.5" />
              <span>{t.blockedUsers}</span>
            </h2>
            <span className="text-[11px] font-bold text-[#7A8A82] tabular-nums">
              {blockedUsers.length}
            </span>
          </div>

          {blockedUsers.length === 0 ? (
            <p className="text-xs text-[#708078] dark:text-[#8FA499]">{t.noBlockedUsers}</p>
          ) : (
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {blockedUsers.map((u) => (
                <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AvatarView
                      initials={u.displayInitials}
                      name={locale === 'ar' ? u.fullNameAr : u.fullNameEn}
                      tone={u.avatarTone}
                      size="xs"
                    />
                    <span className="text-xs font-bold text-[#111C17] dark:text-[#EEF3F0] truncate">
                      {locale === 'ar' ? u.fullNameAr : u.fullNameEn}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnblockUser(u.id)}
                    className="min-h-[34px] px-3 rounded-xl bg-[#EAF2ED] dark:bg-[#1E3B2D] text-[#0F5132] dark:text-[#8EE0B5] text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    {t.unblock}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Editable Profile Form */}
        <form onSubmit={handleSave} className="card-elevated rounded-[26px] p-4 space-y-3">
          <h2 className="text-xs font-extrabold text-[#6C7C74] dark:text-[#8FA499]">
            {t.editProfile}
          </h2>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499]">
              {t.fullNameLabel}
            </span>
            <input
              type="text"
              value={locale === 'ar' ? form.fullNameAr : form.fullNameEn}
              onChange={(e) =>
                setForm(
                  locale === 'ar'
                    ? { ...form, fullNameAr: e.target.value }
                    : { ...form, fullNameEn: e.target.value }
                )
              }
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-sm text-[#111C17] dark:text-[#EEF3F0]"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499]">
                {t.cityLabel}
              </span>
              <select
                value={form.cityAr}
                onChange={(e) => {
                  const found = CITIES.find((c) => c.ar === e.target.value);
                  if (found) setForm({ ...form, cityAr: found.ar, cityEn: found.en });
                }}
                className="w-full min-h-[42px] px-3 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]"
              >
                {CITIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.ar}>
                    {c[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499]">
                {t.educationLabel}
              </span>
              <select
                value={form.education}
                onChange={(e) =>
                  setForm({ ...form, education: e.target.value as EducationLevel })
                }
                className="w-full min-h-[42px] px-3 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]"
              >
                {(Object.keys(EDUCATION_LABELS) as EducationLevel[]).map((edu) => (
                  <option key={edu} value={edu}>
                    {EDUCATION_LABELS[edu][locale]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499]">
              {t.professionLabel}
            </span>
            <input
              type="text"
              value={locale === 'ar' ? form.professionAr : form.professionEn}
              onChange={(e) =>
                setForm(
                  locale === 'ar'
                    ? { ...form, professionAr: e.target.value }
                    : { ...form, professionEn: e.target.value }
                )
              }
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-sm text-[#111C17] dark:text-[#EEF3F0]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499]">
              {t.bioLabel}
            </span>
            <textarea
              rows={3}
              value={locale === 'ar' ? form.bioAr : form.bioEn}
              onChange={(e) =>
                setForm(
                  locale === 'ar'
                    ? { ...form, bioAr: e.target.value }
                    : { ...form, bioEn: e.target.value }
                )
              }
              className="w-full p-3.5 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-sm text-[#111C17] dark:text-[#EEF3F0] resize-none"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-2xl bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{t.saveChanges}</span>
          </button>
        </form>

        {/* Actions */}
        <section className="card-elevated rounded-[26px] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
          <button
            type="button"
            onClick={onSwitchToAdmin}
            className="w-full min-h-[52px] px-4 flex items-center justify-between text-xs font-bold text-[#9B7936] dark:text-[#E2C68A] hover:bg-[#FBF6EA] dark:hover:bg-white/[0.03] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4" />
              <span>{t.adminPanel}</span>
            </span>
            <ChevronDir className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[52px] px-4 flex items-center gap-2.5 text-xs font-bold text-[#9A2E2E] dark:text-[#F5A3A3] hover:bg-[#FDF4F4] dark:hover:bg-white/[0.03] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.logout}</span>
          </button>
        </section>
      </div>
    </div>
  );
}
