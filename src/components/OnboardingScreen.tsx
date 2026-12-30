import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { ASSETS } from '../data/mockData';
import { Gender, UserRole } from '../types/models';
import { MithaqLogo } from './MithaqLogo';

interface OnboardingScreenProps {
  selectedGender: Gender;
  onSelectGender: (gender: Gender) => void;
  onLogin: (role: UserRole) => void;
}

export function OnboardingScreen({
  selectedGender,
  onSelectGender,
  onLogin,
}: OnboardingScreenProps) {
  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#062416] text-white">
      {/* Full-bleed architectural Islamic arch photograph */}
      <img
        src={ASSETS.onboardingBg}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-[1.03]"
      />

      {/* Cinematic multi-stop dark emerald scrim for magazine-grade legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#072416]/55 via-[#082618]/25 to-[#061E13]/96"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#051B11] via-[#072416]/90 to-transparent"
        aria-hidden="true"
      />

      {/* Quiet Top Brand Lockup */}
      <div className="relative z-10 px-6 pt-14 sm:pt-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/95 flex items-center justify-center shadow-lg">
            <MithaqLogo size={26} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">ميثاق</span>
        </div>
        <span className="text-[11px] font-semibold text-[#F0D8A4]/90">
          خصوصية · موثوقية
        </span>
      </div>

      {/* Editorial Hero Bottom Stack */}
      <div className="relative z-10 px-5 pb-9 sm:pb-11 space-y-6">
        <div className="space-y-2.5 px-1">
          <h1 className="text-[36px] font-extrabold leading-[1.18] tracking-tight text-white">
            بداية هادئة
            <br />
            لأسرة تدوم.
          </h1>
          <p className="text-[14px] leading-7 text-white/80 max-w-[300px]">
            منصة عربية للزواج الشرعي الجاد؛ حسابات موثّقة يدوياً ومحادثات لا تبدأ إلا بعد القبول المتبادل.
          </p>
        </div>

        {/* Frosted Glass Demo Switcher & Actions */}
        <div className="bg-white/[0.09] backdrop-blur-2xl rounded-[28px] p-3 ring-1 ring-white/15 space-y-3 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.5)]">
          {/* Clean Segmented Persona Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-black/25 rounded-[18px]">
            <button
              type="button"
              onClick={() => onSelectGender('male')}
              className={`min-h-[40px] rounded-[14px] text-xs font-bold transition-all duration-200 cursor-pointer ${
                selectedGender === 'male'
                  ? 'bg-white text-[#0A3B24] shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              باحث · أحمد
            </button>
            <button
              type="button"
              onClick={() => onSelectGender('female')}
              className={`min-h-[40px] rounded-[14px] text-xs font-bold transition-all duration-200 cursor-pointer ${
                selectedGender === 'female'
                  ? 'bg-white text-[#0A3B24] shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              باحثة · سارة
            </button>
          </div>

          {/* Primary Action */}
          <button
            type="button"
            onClick={() => onLogin('user')}
            className="w-full min-h-[52px] px-5 rounded-[18px] bg-[#C9A45C] hover:bg-[#D5B26E] active:scale-[0.985] text-[#082416] font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(201,164,92,0.55)] transition-all cursor-pointer"
          >
            <span>ابدأ التجربة كمستخدم</span>
            <ArrowLeft className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
          </button>

          {/* Secondary Admin Entry */}
          <button
            type="button"
            onClick={() => onLogin('admin')}
            className="w-full min-h-[46px] px-5 rounded-[18px] bg-white/10 hover:bg-white/18 active:scale-[0.985] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#E6CE97]" aria-hidden="true" />
            <span>دخول لوحة تحكم الإدارة / الجمعية</span>
          </button>
        </div>
      </div>
    </div>
  );
}
