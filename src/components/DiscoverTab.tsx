import { useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  Eye,
  EyeOff,
  Check,
  X,
  Send,
  ShieldCheck,
  BadgeCheck,
  MapPin,
  Briefcase,
  GraduationCap,
  Clock,
  ChevronLeft,
  RotateCcw,
} from 'lucide-react';
import {
  CITIES,
  EDUCATION_LABELS,
  getMaritalLabel,
} from '../data/mockData';
import {
  ConnectionRequest,
  EducationLevel,
  FilterCriteria,
  MaritalStatus,
  UserProfile,
} from '../types/models';
import { AvatarView } from './AvatarView';
import { MithaqLogo } from './MithaqLogo';

interface DiscoverTabProps {
  currentUser: UserProfile;
  profiles: UserProfile[];
  requests: ConnectionRequest[];
  matchedPartnerIds: Set<string>;
  blockedPartnerIds: Set<string>;
  filters: FilterCriteria;
  onChangeFilters: (next: FilterCriteria) => void;
  onToggleBlur: (profileId: string) => void;
  onSendRequest: (receiverId: string, introMessage: string) => void;
  onOpenChatWithPartner: (partnerId: string) => void;
  onSwitchToAdmin: () => void;
}

const DEFAULT_FILTERS: FilterCriteria = {
  minAge: 20,
  maxAge: 50,
  city: 'الكل',
  maritalStatus: 'all',
  education: 'all',
};

export function DiscoverTab({
  currentUser,
  profiles,
  requests,
  matchedPartnerIds,
  blockedPartnerIds,
  filters,
  onChangeFilters,
  onToggleBlur,
  onSendRequest,
  onOpenChatWithPartner,
  onSwitchToAdmin,
}: DiscoverTabProps) {
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<FilterCriteria>(filters);
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const [requestTarget, setRequestTarget] = useState<UserProfile | null>(null);
  const [introText, setIntroText] = useState(
    'السلام عليكم ورحمة الله، اطلعت على ملفكم الكريم وأتمنى التعارف المبدئي الجاد وفق الضوابط الشرعية.'
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.city !== 'الكل') count += 1;
    if (filters.maritalStatus !== 'all') count += 1;
    if (filters.education !== 'all') count += 1;
    if (filters.minAge !== 20 || filters.maxAge !== 50) count += 1;
    return count;
  }, [filters]);

  const discoverableProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (p.accountStatus !== 'verified') return false;
      if (p.id === currentUser.id) return false;
      if (p.gender === currentUser.gender) return false;
      if (blockedPartnerIds.has(p.id)) return false;
      if (p.age < filters.minAge || p.age > filters.maxAge) return false;
      if (filters.city !== 'الكل' && p.city !== filters.city) return false;
      if (filters.maritalStatus !== 'all' && p.maritalStatus !== filters.maritalStatus) {
        return false;
      }
      if (filters.education !== 'all' && p.education !== filters.education) {
        return false;
      }
      return true;
    });
  }, [profiles, currentUser, blockedPartnerIds, filters]);

  const getRelationState = (profileId: string): 'matched' | 'sent' | 'incoming' | 'none' => {
    if (matchedPartnerIds.has(profileId)) return 'matched';
    const sent = requests.find(
      (r) => r.senderId === currentUser.id && r.receiverId === profileId && r.status === 'pending'
    );
    if (sent) return 'sent';
    const incoming = requests.find(
      (r) => r.senderId === profileId && r.receiverId === currentUser.id && r.status === 'pending'
    );
    if (incoming) return 'incoming';
    return 'none';
  };

  const openFilterSheet = () => {
    setDraftFilters(filters);
    setFilterSheetOpen(true);
  };

  const applyFilters = () => {
    onChangeFilters(draftFilters);
    setFilterSheetOpen(false);
  };

  const resetFilters = () => {
    onChangeFilters(DEFAULT_FILTERS);
    setDraftFilters(DEFAULT_FILTERS);
    setFilterSheetOpen(false);
  };

  const openRequestModal = (profile: UserProfile) => {
    setSelectedProfile(null);
    setRequestTarget(profile);
    setIntroText(
      'السلام عليكم ورحمة الله، اطلعت على ملفكم الكريم وأقدر الوضوح فيه. أرحب بالتواصل الجاد والمحترم بإشراف المنصة.'
    );
  };

  const handleConfirmSend = () => {
    if (!requestTarget) return;
    const trimmed = introText.trim();
    if (!trimmed) return;
    onSendRequest(requestTarget.id, trimmed);
    setRequestTarget(null);
  };

  const maritalQuickOptions: Array<{ id: 'all' | MaritalStatus; label: string }> = [
    { id: 'all', label: 'الجميع' },
    { id: 'single', label: currentUser.gender === 'male' ? 'عزباء' : 'أعزب' },
    { id: 'divorced', label: currentUser.gender === 'male' ? 'مطلقة' : 'مطلق' },
    { id: 'widowed', label: currentUser.gender === 'male' ? 'أرملة' : 'أرمل' },
  ];

  const activeModalProfile = selectedProfile
    ? profiles.find((p) => p.id === selectedProfile.id) ?? selectedProfile
    : null;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F4]">
      {/* Airy Modern Top App Header */}
      <header className="shrink-0 bg-[#F5F6F4]/92 backdrop-blur-xl px-4 pt-3 pb-2.5 space-y-2.5 z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[13px] bg-white shadow-[0_4px_14px_-4px_rgba(15,81,50,0.18)] flex items-center justify-center shrink-0">
              <MithaqLogo size={22} />
            </div>
            <div>
              <h1 className="text-[20px] font-extrabold text-[#111C17] leading-none tracking-tight">
                استكشاف
              </h1>
              <p className="text-[11px] text-[#6C7C74] mt-0.5 tabular-nums">
                {discoverableProfiles.length} ملف موثّق مناسب لك
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToAdmin}
              aria-label="التبديل إلى لوحة الإدارة"
              title="لوحة تحكم الإدارة"
              className="w-10 h-10 rounded-full bg-white text-[#9B7936] shadow-[0_4px_14px_-4px_rgba(10,38,25,0.12)] flex items-center justify-center hover:bg-[#FBF6EA] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={openFilterSheet}
              aria-label="تصفية النتائج"
              className={`relative w-10 h-10 rounded-full flex items-center justify-center shadow-[0_4px_14px_-4px_rgba(10,38,25,0.12)] transition-colors cursor-pointer ${
                activeFilterCount > 0
                  ? 'bg-[#0F5132] text-white'
                  : 'bg-white text-[#111C17] hover:bg-[#EAF2ED]'
              }`}
            >
              <SlidersHorizontal className="w-[17px] h-[17px]" aria-hidden="true" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-0.5 -left-0.5 w-4 h-4 rounded-full bg-[#C5A059] text-[#092719] text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-[#F5F6F4]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sleek Horizontal Quick Filter Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {maritalQuickOptions.map((opt) => {
            const active = filters.maritalStatus === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeFilters({ ...filters, maritalStatus: opt.id })}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111C17] text-white shadow-sm'
                    : 'bg-white text-[#4A5B52] hover:bg-[#EAEEEB]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          <select
            aria-label="تصفية حسب المدينة"
            value={filters.city}
            onChange={(e) => onChangeFilters({ ...filters, city: e.target.value })}
            className="min-h-[34px] px-3.5 rounded-full text-xs font-bold bg-white text-[#111C17] shrink-0 cursor-pointer border-0 shadow-[0_1px_4px_rgba(0,0,0,0.04)] focus:ring-1 focus:ring-[#0F5132]"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city === 'الكل' ? 'كل المدن' : city}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Flagship Editorial Portrait Feed */}
      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-2 pb-28 space-y-5">
        {activeFilterCount > 0 && (
          <div className="flex items-center justify-between text-[11px] text-[#5C6D64] px-1">
            <span>
              العمر <span className="tabular-nums font-bold">{filters.minAge}–{filters.maxAge}</span>
              {filters.education !== 'all' ? ` · ${EDUCATION_LABELS[filters.education]}` : ''}
              {filters.city !== 'الكل' ? ` · ${filters.city}` : ''}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#0F5132] font-bold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>مسح</span>
            </button>
          </div>
        )}

        {discoverableProfiles.length === 0 ? (
          <div className="card-elevated rounded-[30px] p-10 text-center space-y-3 mt-4">
            <p className="text-base font-extrabold text-[#111C17]">لا توجد ملفات مطابقة</p>
            <p className="text-xs text-[#6C7C74] leading-6 max-w-[230px] mx-auto">
              وسّع نطاق العمر أو اختر مدينة أخرى لعرض المزيد من الباحثين الموثّقين.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] px-6 rounded-2xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
            >
              عرض جميع الملفات
            </button>
          </div>
        ) : (
          discoverableProfiles.map((profile) => {
            const relation = getRelationState(profile.id);
            const hasPhoto = Boolean(profile.avatarUrl);

            return (
              <article
                key={profile.id}
                className="bg-white rounded-[30px] overflow-hidden card-hero-shadow animate-card-enter"
              >
                {/* Full-Bleed Editorial Hero Portrait */}
                <div
                  onClick={() => setSelectedProfile(profile)}
                  className="relative w-full aspect-[4/4.35] overflow-hidden cursor-pointer group"
                >
                  <AvatarView
                    initials={profile.displayInitials}
                    name={profile.fullName}
                    avatarUrl={profile.avatarUrl}
                    tone={profile.avatarTone}
                    blurred={profile.photoBlurred}
                    size="hero"
                    shape="card"
                  />

                  {/* Subtle top bar scrim + frosted controls */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/30 to-transparent" />

                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md text-white text-[11px] font-semibold ring-1 ring-white/15">
                      <MapPin className="w-3 h-3 text-[#E6CE97]" aria-hidden="true" />
                      <span>{profile.city}</span>
                    </span>

                    {hasPhoto && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBlur(profile.id);
                        }}
                        aria-label={
                          profile.photoBlurred ? 'إظهار الصورة للمعاينة' : 'تمويه الصورة للخصوصية'
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white text-[11px] font-semibold ring-1 ring-white/20 transition-colors cursor-pointer"
                      >
                        {profile.photoBlurred ? (
                          <>
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>معاينة</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>تمويه</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Velvety Bottom Scrim with Name, Verification & Key Facts */}
                  <div className="absolute inset-x-0 bottom-0 pt-20 pb-4 px-4 bg-gradient-to-t from-[#071D13]/92 via-[#071D13]/52 to-transparent text-white space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-[22px] font-extrabold leading-tight tracking-tight">
                        {profile.fullName}،{' '}
                        <span className="tabular-nums font-bold">{profile.age}</span>
                      </h2>
                      <BadgeCheck
                        className="w-5 h-5 text-[#DFC386] shrink-0"
                        fill="#0F5132"
                        aria-label="حساب موثق"
                      />
                    </div>

                    <p className="text-[13px] font-medium text-white/90 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[#DFC386] shrink-0" aria-hidden="true" />
                      <span className="truncate">{profile.profession}</span>
                    </p>

                    <p className="text-[11.5px] text-white/75 pt-0.5">
                      {getMaritalLabel(profile.maritalStatus, profile.gender)}
                      <span aria-hidden="true"> · </span>
                      {EDUCATION_LABELS[profile.education]}
                      <span aria-hidden="true"> · </span>
                      {profile.marriageTimeline}
                    </p>
                  </div>
                </div>

                {/* Editorial Prompt Body (Hinge-inspired dignified card layout) */}
                <div className="p-4 space-y-3.5 bg-white">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-[#9B7936]">
                      نبذة وهدف الزواج
                    </p>
                    <p className="text-[13.5px] leading-6 text-[#26352D]">
                      {profile.bio}
                    </p>
                  </div>

                  {/* Signature Action Row */}
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedProfile(profile)}
                      className="min-h-[48px] px-4 rounded-2xl bg-[#F3F5F3] hover:bg-[#E7ECE9] text-[#111C17] text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shrink-0"
                    >
                      <span>عرض الملف</span>
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {relation === 'matched' ? (
                      <button
                        type="button"
                        onClick={() => onOpenChatWithPartner(profile.id)}
                        className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#EAF2ED] hover:bg-[#DAE9DF] text-[#0F5132] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>فتح المحادثة</span>
                      </button>
                    ) : relation === 'sent' ? (
                      <button
                        type="button"
                        disabled
                        className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#FBF6EA] text-[#9B7936] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-default"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>تم إرسال الطلب</span>
                      </button>
                    ) : relation === 'incoming' ? (
                      <button
                        type="button"
                        onClick={() => setSelectedProfile(profile)}
                        className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#C5A059] hover:bg-[#B8924C] text-[#092719] text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        لديك طلب وارد
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openRequestModal(profile)}
                        className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] active:scale-[0.985] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(15,81,50,0.55)] transition-all cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>طلب تواصل جاد</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Filter Bottom Sheet */}
      {filterSheetOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-[#071D13]/50 backdrop-blur-[3px] animate-fade-in">
          <button
            type="button"
            aria-label="إغلاق التصفية"
            className="flex-1 w-full cursor-pointer"
            onClick={() => setFilterSheetOpen(false)}
          />
          <div className="bg-white rounded-t-[32px] px-5 pt-3 pb-7 space-y-5 animate-sheet-up max-h-[82%] overflow-y-auto phone-scroll shadow-2xl">
            <div className="w-10 h-1 bg-[#D8DFDB] rounded-full mx-auto" aria-hidden="true" />

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#111C17]">معايير البحث</h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F3F5F3] flex items-center justify-center text-[#5C6D64] cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 bg-[#F6F8F6] rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#111C17]">الفئة العمرية</span>
                <span className="text-[#0F5132] font-extrabold tabular-nums">
                  {draftFilters.minAge} – {draftFilters.maxAge} سنة
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label className="space-y-1.5">
                  <span className="text-[11px] text-[#6C7C74]">من</span>
                  <input
                    type="range"
                    min={18}
                    max={draftFilters.maxAge - 1}
                    value={draftFilters.minAge}
                    onChange={(e) =>
                      setDraftFilters({ ...draftFilters, minAge: Number(e.target.value) })
                    }
                    className="w-full accent-[#0F5132]"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[11px] text-[#6C7C74]">إلى</span>
                  <input
                    type="range"
                    min={draftFilters.minAge + 1}
                    max={65}
                    value={draftFilters.maxAge}
                    onChange={(e) =>
                      setDraftFilters({ ...draftFilters, maxAge: Number(e.target.value) })
                    }
                    className="w-full accent-[#0F5132]"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#111C17]">الحالة الاجتماعية</span>
              <div className="grid grid-cols-4 gap-1.5">
                {maritalQuickOptions.map((opt) => {
                  const active = draftFilters.maritalStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDraftFilters({ ...draftFilters, maritalStatus: opt.id })
                      }
                      className={`min-h-[42px] rounded-2xl text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F5132] text-white'
                          : 'bg-[#F3F5F3] text-[#3D4D45] hover:bg-[#E7ECE9]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#111C17]">المدينة</span>
                <select
                  value={draftFilters.city}
                  onChange={(e) => setDraftFilters({ ...draftFilters, city: e.target.value })}
                  className="w-full min-h-[46px] px-3 rounded-2xl bg-[#F4F6F4] border-0 text-sm font-medium text-[#111C17]"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#111C17]">المؤهل العلمي</span>
                <select
                  value={draftFilters.education}
                  onChange={(e) =>
                    setDraftFilters({
                      ...draftFilters,
                      education: e.target.value as 'all' | EducationLevel,
                    })
                  }
                  className="w-full min-h-[46px] px-3 rounded-2xl bg-[#F4F6F4] border-0 text-sm font-medium text-[#111C17]"
                >
                  <option value="all">الكل</option>
                  {(Object.keys(EDUCATION_LABELS) as EducationLevel[]).map((edu) => (
                    <option key={edu} value={edu}>
                      {EDUCATION_LABELS[edu]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[50px] rounded-2xl bg-[#F3F5F3] text-[#3D4D45] text-xs font-bold cursor-pointer"
              >
                إعادة ضبط
              </button>
              <button
                type="button"
                onClick={applyFilters}
                className="col-span-2 min-h-[50px] rounded-2xl bg-[#0F5132] text-white text-sm font-extrabold shadow-[0_10px_22px_-8px_rgba(15,81,50,0.5)] cursor-pointer"
              >
                عرض النتائج
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Editorial Profile Sheet */}
      {activeModalProfile && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-[#071D13]/55 backdrop-blur-[3px] animate-fade-in">
          <div className="bg-[#F5F6F4] rounded-t-[34px] overflow-hidden flex flex-col max-h-[90%] animate-sheet-up shadow-2xl">
            <div className="flex-1 overflow-y-auto phone-scroll pb-24">
              {/* Sheet Hero Photo */}
              <div className="relative w-full aspect-[4/3.6]">
                <AvatarView
                  initials={activeModalProfile.displayInitials}
                  name={activeModalProfile.fullName}
                  avatarUrl={activeModalProfile.avatarUrl}
                  tone={activeModalProfile.avatarTone}
                  blurred={activeModalProfile.photoBlurred}
                  size="hero"
                  shape="card"
                />
                <div className="absolute top-3.5 inset-x-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedProfile(null)}
                    aria-label="إغلاق الملف"
                    className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {activeModalProfile.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => onToggleBlur(activeModalProfile.id)}
                      className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      {activeModalProfile.photoBlurred ? (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>إظهار الصورة</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>تمويه</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="absolute inset-x-0 bottom-0 pt-16 pb-4 px-5 bg-gradient-to-t from-[#071D13]/92 via-[#071D13]/50 to-transparent text-white">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-2xl font-extrabold">
                      {activeModalProfile.fullName}،{' '}
                      <span className="tabular-nums">{activeModalProfile.age}</span>
                    </h2>
                    <BadgeCheck className="w-5 h-5 text-[#DFC386]" fill="#0F5132" />
                  </div>
                  <p className="text-xs text-white/85 mt-0.5">{activeModalProfile.profession}</p>
                </div>
              </div>

              {/* Clean Hinge-style Prompt Stack */}
              <div className="p-4 space-y-3">
                {/* Key Facts Row */}
                <div className="bg-white rounded-3xl p-4 grid grid-cols-2 gap-y-3.5 gap-x-3 text-xs card-elevated">
                  <div className="flex items-center gap-2 text-[#26352D]">
                    <MapPin className="w-4 h-4 text-[#0F5132] shrink-0" />
                    <span className="font-semibold">{activeModalProfile.city}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#26352D]">
                    <GraduationCap className="w-4 h-4 text-[#0F5132] shrink-0" />
                    <span className="font-semibold">
                      {EDUCATION_LABELS[activeModalProfile.education]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#26352D]">
                    <ShieldCheck className="w-4 h-4 text-[#9B7936] shrink-0" />
                    <span className="font-semibold">
                      {getMaritalLabel(activeModalProfile.maritalStatus, activeModalProfile.gender)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#26352D]">
                    <Clock className="w-4 h-4 text-[#0F5132] shrink-0" />
                    <span className="font-semibold truncate">
                      {activeModalProfile.marriageTimeline}
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-4 space-y-1.5 card-elevated">
                  <p className="text-[11px] font-bold text-[#9B7936]">نبذة شخصية</p>
                  <p className="text-[14px] leading-7 text-[#1C2A23] font-medium">
                    {activeModalProfile.bio}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-4 space-y-1.5 card-elevated">
                  <p className="text-[11px] font-bold text-[#9B7936]">أهم القيم الأسرية لدي</p>
                  <p className="text-[14px] leading-7 text-[#1C2A23] font-medium">
                    {activeModalProfile.familyValues}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-4 space-y-1.5 card-elevated">
                  <p className="text-[11px] font-bold text-[#9B7936]">ضوابط التواصل والجدية</p>
                  <p className="text-[14px] leading-7 text-[#1C2A23] font-medium">
                    {activeModalProfile.commitmentNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Sticky Frosted Action Footer inside Sheet */}
            <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-white via-white/95 to-transparent">
              {getRelationState(activeModalProfile.id) === 'matched' ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = activeModalProfile.id;
                    setSelectedProfile(null);
                    onOpenChatWithPartner(id);
                  }}
                  className="w-full min-h-[50px] rounded-2xl bg-[#0F5132] text-white text-sm font-extrabold shadow-lg cursor-pointer"
                >
                  الانتقال إلى المحادثة
                </button>
              ) : getRelationState(activeModalProfile.id) === 'sent' ? (
                <div className="w-full min-h-[48px] rounded-2xl bg-[#FBF6EA] text-[#9B7936] text-xs font-extrabold flex items-center justify-center">
                  تم إرسال طلب التواصل — بانتظار الرد
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openRequestModal(activeModalProfile)}
                  className="w-full min-h-[52px] rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(15,81,50,0.6)] cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>إرسال طلب تواصل جاد</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Send Request Bottom Sheet */}
      {requestTarget && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-[#071D13]/50 backdrop-blur-[3px] animate-fade-in">
          <button
            type="button"
            aria-label="إلغاء"
            className="flex-1 w-full cursor-pointer"
            onClick={() => setRequestTarget(null)}
          />
          <div className="bg-white rounded-t-[32px] px-5 pt-3 pb-7 space-y-4 animate-sheet-up shadow-2xl">
            <div className="w-10 h-1 bg-[#D8DFDB] rounded-full mx-auto" />
            <div className="flex items-center gap-3">
              <AvatarView
                initials={requestTarget.displayInitials}
                name={requestTarget.fullName}
                avatarUrl={requestTarget.avatarUrl}
                tone={requestTarget.avatarTone}
                blurred={requestTarget.photoBlurred}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-extrabold text-[#111C17] truncate">
                  طلب تواصل مع {requestTarget.fullName}
                </h2>
                <p className="text-[11px] text-[#6C7C74]">
                  المحادثة لا تُفتح إلا بعد موافقة الطرف الآخر
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="w-8 h-8 rounded-full bg-[#F3F5F3] flex items-center justify-center text-[#5C6D64] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              rows={4}
              maxLength={320}
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              className="w-full p-4 rounded-2xl bg-[#F5F6F4] border-0 text-sm leading-6 text-[#111C17] resize-none focus:ring-2 focus:ring-[#0F5132]/25"
              placeholder="اكتب رسالة تعريفية قصيرة ومحترمة..."
            />

            <div className="flex items-center justify-between text-[11px] text-[#6C7C74] px-1">
              <span>محتوى جاد ومحترم فقط</span>
              <span className="tabular-nums">{introText.length}/320</span>
            </div>

            <button
              type="button"
              onClick={handleConfirmSend}
              disabled={!introText.trim()}
              className="w-full min-h-[50px] rounded-2xl bg-[#0F5132] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(15,81,50,0.55)] cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>إرسال الطلب الآن</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
