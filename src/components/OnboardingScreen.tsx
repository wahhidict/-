import { useState } from 'react';
import { ShieldCheck, ArrowLeft, ArrowRight, Globe, Sun, Moon, UserPlus } from 'lucide-react';
import { ASSETS, CITIES, EDUCATION_LABELS } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import { EducationLevel, Gender, Locale, ThemeMode, UserRole } from '../types/models';
import { MawaddaLogo } from './MawaddaLogo';

interface NewAccountPayload {
  fullName: string;
  age: number;
  gender: Gender;
  cityId: string;
  profession: string;
  education: EducationLevel;
  bio: string;
}

interface OnboardingScreenProps {
  locale: Locale;
  theme: ThemeMode;
  selectedGender: Gender;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
  onSelectGender: (gender: Gender) => void;
  onLogin: (role: UserRole) => void;
  onCreateAccount: (payload: NewAccountPayload) => void;
}

export function OnboardingScreen({
  locale,
  theme,
  selectedGender,
  onToggleLocale,
  onToggleTheme,
  onSelectGender,
  onLogin,
  onCreateAccount,
}: OnboardingScreenProps) {
  const t = getCopy(locale);
  const [mode, setMode] = useState<'welcome' | 'register'>('welcome');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState(28);
  const [gender, setGender] = useState<Gender>(selectedGender);
  const [cityId, setCityId] = useState('riyadh');
  const [profession, setProfession] = useState('');
  const [education, setEducation] = useState<EducationLevel>('bachelor');
  const [bio, setBio] = useState('');
  const [formError, setFormError] = useState('');

  const DirArrow = locale === 'ar' ? ArrowLeft : ArrowRight;

  const handleSubmitRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setFormError(locale === 'ar' ? 'يرجى إدخال الاسم الكامل' : 'Please enter your full name');
      return;
    }
    if (profession.trim().length < 2) {
      setFormError(locale === 'ar' ? 'يرجى إدخال المهنة' : 'Please enter your profession');
      return;
    }
    setFormError('');
    onCreateAccount({
      fullName: fullName.trim(),
      age: Math.max(18, Math.min(75, age || 25)),
      gender,
      cityId,
      profession: profession.trim(),
      education,
      bio:
        bio.trim() ||
        (locale === 'ar'
          ? 'أبحث عن ارتباط جاد ومستقر يقوم على المودة والاحترام.'
          : 'Seeking a serious, calm marriage built on mutual respect.'),
    });
  };

  if (mode === 'register') {
    return (
      <div className="flex-1 flex flex-col bg-[#F5F6F3] dark:bg-[#0E1713] text-[#111C17] dark:text-[#EEF3F0] overflow-hidden">
        <header className="shrink-0 px-4 pt-14 sm:pt-12 pb-3 flex items-center justify-between border-b border-black/[0.05] dark:border-white/10">
          <button
            type="button"
            onClick={() => setMode('welcome')}
            className="text-xs font-bold text-[#0F5132] dark:text-[#E2C68A] flex items-center gap-1 cursor-pointer"
          >
            {locale === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{t.back}</span>
          </button>
          <span className="text-xs font-extrabold text-[#111C17] dark:text-white">
            {t.brandName}
          </span>
          <div className="w-12" />
        </header>

        <form
          onSubmit={handleSubmitRegister}
          className="flex-1 overflow-y-auto phone-scroll px-5 py-5 space-y-4 pb-10"
        >
          <div>
            <h1 className="text-2xl font-extrabold">{t.registerTitle}</h1>
            <p className="text-xs text-[#6C7C74] dark:text-[#8DA196] mt-1">
              {t.registerSubtitle}
            </p>
          </div>

          {formError && (
            <div className="p-3 rounded-2xl bg-[#FDF1F1] dark:bg-[#3A1B1B] text-[#9A2E2E] dark:text-[#F5B4B4] text-xs font-bold">
              {formError}
            </div>
          )}

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
              {t.fullNameLabel}
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={locale === 'ar' ? 'مثال: عبدالرحمن الشهري' : 'e.g. Omar Al-Qahtani'}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
                {t.ageLabel}
              </span>
              <input
                type="number"
                min={18}
                max={75}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
                {t.genderLabel}
              </span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full min-h-[46px] px-3 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm"
              >
                <option value="male">{t.male}</option>
                <option value="female">{t.female}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
                {t.cityLabel}
              </span>
              <select
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className="w-full min-h-[46px] px-3 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm"
              >
                {CITIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {locale === 'ar' ? c.ar : c.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
                {t.educationLabel}
              </span>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value as EducationLevel)}
                className="w-full min-h-[46px] px-3 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm"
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
            <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
              {t.professionLabel}
            </span>
            <input
              type="text"
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              placeholder={locale === 'ar' ? 'مثال: مهندس معماري' : 'e.g. Architect'}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#5C6D64] dark:text-[#9BB0A5]">
              {t.bioLabel}
            </span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-4 rounded-2xl bg-white dark:bg-[#15221C] ring-1 ring-black/[0.06] dark:ring-white/10 text-sm resize-none"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[52px] rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.submitRegister}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#062416] text-white">
      <img
        src={ASSETS.onboardingBg}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#072416]/55 via-[#082618]/25 to-[#061E13]/96"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#051B11] via-[#072416]/90 to-transparent"
        aria-hidden="true"
      />

      {/* Top Row with Brand + Instant Locale/Theme Controls */}
      <div className="relative z-10 px-5 pt-14 sm:pt-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/95 flex items-center justify-center shadow-lg">
            <MawaddaLogo size={26} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            {t.brandName}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleLocale}
            className="h-9 px-3 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md text-[11px] font-bold text-white ring-1 ring-white/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#E2C68A]" />
            <span>{locale === 'ar' ? 'EN' : 'عربي'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md text-white ring-1 ring-white/20 flex items-center justify-center cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5 text-[#E2C68A]" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[#E2C68A]" />
            )}
          </button>
        </div>
      </div>

      {/* Editorial Hero Bottom Stack */}
      <div className="relative z-10 px-5 pb-9 sm:pb-11 space-y-5">
        <div className="space-y-2.5 px-1">
          <h1 className="text-[34px] font-extrabold leading-[1.18] tracking-tight text-white">
            {t.onboardingHeadlineTop}
            <br />
            {t.onboardingHeadlineBottom}
          </h1>
          <p className="text-[13.5px] leading-7 text-white/82 max-w-[310px]">
            {t.onboardingDesc}
          </p>
        </div>

        <div className="bg-white/[0.1] backdrop-blur-2xl rounded-[28px] p-3 ring-1 ring-white/15 space-y-2.5 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.5)]">
          <div className="grid grid-cols-2 gap-1 p-1 bg-black/25 rounded-[18px]">
            <button
              type="button"
              onClick={() => onSelectGender('male')}
              className={`min-h-[38px] rounded-[14px] text-xs font-bold transition-all cursor-pointer ${
                selectedGender === 'male'
                  ? 'bg-white text-[#0A3B24] shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {t.demoMale}
            </button>
            <button
              type="button"
              onClick={() => onSelectGender('female')}
              className={`min-h-[38px] rounded-[14px] text-xs font-bold transition-all cursor-pointer ${
                selectedGender === 'female'
                  ? 'bg-white text-[#0A3B24] shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {t.demoFemale}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onLogin('user')}
            className="w-full min-h-[50px] px-5 rounded-[18px] bg-[#C6A15B] hover:bg-[#D5B26E] active:scale-[0.985] text-[#082416] font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(198,161,91,0.55)] transition-all cursor-pointer"
          >
            <span>{t.startDemoUser}</span>
            <DirArrow className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setGender(selectedGender);
                setMode('register');
              }}
              className="min-h-[44px] px-3 rounded-[16px] bg-white/12 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#E2C68A]" />
              <span>{t.createAccountBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onLogin('admin')}
              className="min-h-[44px] px-3 rounded-[16px] bg-white/12 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#E2C68A]" />
              <span>{t.loginAdminBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
