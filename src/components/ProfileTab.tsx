import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Code2,
  EyeOff,
  Eye,
  LogOut,
  Save,
  ChevronLeft,
  BadgeCheck,
} from 'lucide-react';
import { CITIES, EDUCATION_LABELS } from '../data/mockData';
import { EducationLevel, Gender, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';

interface ProfileTabProps {
  currentUser: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  onOpenExportModal: () => void;
  onSwitchToAdmin: () => void;
  onSwitchDemoGender: (gender: Gender) => void;
  onLogout: () => void;
}

export function ProfileTab({
  currentUser,
  onUpdateProfile,
  onOpenExportModal,
  onSwitchToAdmin,
  onSwitchDemoGender,
  onLogout,
}: ProfileTabProps) {
  const [form, setForm] = useState<UserProfile>(currentUser);

  useEffect(() => {
    setForm(currentUser);
  }, [currentUser]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = form.fullName.trim().split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2 ? `${parts[0][0]} ${parts[1][0]}` : form.displayInitials;
    onUpdateProfile({
      ...form,
      fullName: form.fullName.trim() || currentUser.fullName,
      displayInitials: initials,
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F4]">
      <header className="shrink-0 bg-[#F5F6F4]/92 backdrop-blur-xl px-4 pt-3 pb-2 z-20">
        <h1 className="text-[24px] font-extrabold text-[#111C17] leading-tight tracking-tight">
          حسابي
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-2 pb-28 space-y-4">
        {/* Flagship Profile Identity Hero Card */}
        <section className="relative bg-white rounded-[30px] p-5 card-elevated text-center space-y-3 overflow-hidden">
          <div className="mx-auto w-fit p-1 rounded-full bg-gradient-to-tr from-[#C5A059] via-[#0F5132] to-[#C5A059]">
            <AvatarView
              initials={form.displayInitials}
              name={form.fullName}
              avatarUrl={form.avatarUrl}
              tone={form.avatarTone}
              blurred={form.photoBlurred}
              size="xl"
              showBlurIndicator
              className="ring-[3px] ring-white"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <h2 className="text-xl font-extrabold text-[#111C17]">{form.fullName}</h2>
              <BadgeCheck className="w-5 h-5 text-[#DFC386]" fill="#0F5132" />
            </div>
            <p className="text-xs font-medium text-[#5C6D64]">
              {form.profession} · {form.city}
            </p>
          </div>
        </section>

        {/* Luxury Dark Emerald Export Card */}
        <section className="relative overflow-hidden rounded-[28px] p-5 bg-gradient-to-br from-[#0F5132] via-[#0B3D26] to-[#072617] text-white shadow-[0_16px_34px_-14px_rgba(9,43,27,0.6)] space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/12 flex items-center justify-center shrink-0 text-[#E9CFA0]">
              <Code2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <h2 className="text-sm font-extrabold text-white">تصدير المخطط البرمجي</h2>
              <p className="text-[11.5px] leading-5 text-white/75">
                احصل على جداول Supabase SQL مع سياسات RLS ودليل Flutter الكامل.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#C5A059] hover:bg-[#D1AC66] text-[#082416] text-xs font-extrabold flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="truncate">تصدير مواصفات المشروع لـ Flutter و Supabase</span>
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </section>

        {/* Clean iOS-Style Editable Form Card */}
        <form onSubmit={handleSave} className="bg-white rounded-[28px] p-5 card-elevated space-y-3.5">
          <h2 className="text-sm font-extrabold text-[#111C17]">تعديل الملف الشخصي</h2>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#6C7C74]">الاسم الكامل</span>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm font-medium text-[#111C17] focus:ring-2 focus:ring-[#0F5132]/20"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#6C7C74]">العمر</span>
              <input
                type="number"
                min={18}
                max={75}
                value={form.age}
                onChange={(e) =>
                  setForm({ ...form, age: Math.max(18, Number(e.target.value) || 18) })
                }
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm font-medium text-[#111C17] tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#6C7C74]">الجنس</span>
              <select
                value={form.gender}
                onChange={(e) => {
                  const nextGender = e.target.value as Gender;
                  setForm({ ...form, gender: nextGender });
                  onSwitchDemoGender(nextGender);
                }}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm font-medium text-[#111C17]"
              >
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#6C7C74]">المدينة</span>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm font-medium text-[#111C17]"
              >
                {CITIES.filter((c) => c !== 'الكل').map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#6C7C74]">المؤهل العلمي</span>
              <select
                value={form.education}
                onChange={(e) =>
                  setForm({ ...form, education: e.target.value as EducationLevel })
                }
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm font-medium text-[#111C17]"
              >
                {(Object.keys(EDUCATION_LABELS) as EducationLevel[]).map((key) => (
                  <option key={key} value={key}>
                    {EDUCATION_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#6C7C74]">المهنة</span>
            <input
              type="text"
              value={form.profession}
              onChange={(e) => setForm({ ...form, profession: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm font-medium text-[#111C17]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#6C7C74]">النبذة الشخصية</span>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full p-3.5 rounded-2xl bg-[#F5F6F4] border-0 text-sm leading-6 text-[#111C17] resize-none"
            />
          </label>

          {/* Photo Privacy Switch */}
          <div className="flex items-center justify-between gap-3 py-2 border-t border-[#EFF2EF]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#EAF2ED] text-[#0F5132] flex items-center justify-center shrink-0">
                {form.photoBlurred ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#111C17]">تمويه الصورة للخصوصية</p>
                <p className="text-[11px] text-[#6C7C74]">
                  {form.photoBlurred ? 'مفعّل — الصورة محمية' : 'معطّل — الصورة ظاهرة'}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.photoBlurred}
              onClick={() => {
                const updated = { ...form, photoBlurred: !form.photoBlurred };
                setForm(updated);
                onUpdateProfile(updated);
              }}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer flex items-center ${
                form.photoBlurred ? 'bg-[#0F5132] justify-start' : 'bg-[#D2DBD6] justify-end'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(15,81,50,0.45)] transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>حفظ التغييرات</span>
          </button>
        </form>

        {/* Grouped iOS Settings Actions */}
        <section className="bg-white rounded-[26px] divide-y divide-[#F0F2F0] card-elevated overflow-hidden">
          <button
            type="button"
            onClick={onSwitchToAdmin}
            className="w-full min-h-[54px] px-4 flex items-center justify-between text-xs font-bold text-[#9B7936] hover:bg-[#FBF6EA] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>لوحة تحكم الإدارة / الجمعية</span>
            </span>
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[54px] px-4 flex items-center gap-3 text-xs font-bold text-[#9A2E2E] hover:bg-[#FDF4F4] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </button>
        </section>
      </div>
    </div>
  );
}
