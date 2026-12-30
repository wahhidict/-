import { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Heart,
  Bookmark,
  MessageCircle,
  X,
  BadgeCheck,
  MapPin,
  Briefcase,
  GraduationCap,
  Clock,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { CITIES, EDUCATION_LABELS, getMaritalLabel } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import {
  EducationLevel,
  FilterCriteria,
  Locale,
  MaritalStatus,
  UserProfile,
} from '../types/models';
import { AvatarView } from './AvatarView';
import { MawaddaLogo } from './MawaddaLogo';

interface DiscoverTabProps {
  locale: Locale;
  currentUser: UserProfile;
  profiles: UserProfile[];
  likedByMeIds: Set<string>;
  favoriteIds: Set<string>;
  matchedPartnerIds: Set<string>;
  blockedPartnerIds: Set<string>;
  filters: FilterCriteria;
  onChangeFilters: (next: FilterCriteria) => void;
  onToggleBlur: (profileId: string) => void;
  onLikeProfile: (profileId: string) => void;
  onToggleFavorite: (profileId: string) => void;
  onViewProfile: (profileId: string) => void;
  onOpenChatWithPartner: (partnerId: string) => void;
  onSwitchToAdmin: () => void;
}

const DEFAULT_FILTERS: FilterCriteria = {
  query: '',
  minAge: 20,
  maxAge: 50,
  city: 'all',
  maritalStatus: 'all',
  education: 'all',
  verifiedOnly: true,
};

export function DiscoverTab({
  locale,
  currentUser,
  profiles,
  likedByMeIds,
  favoriteIds,
  matchedPartnerIds,
  blockedPartnerIds,
  filters,
  onChangeFilters,
  onToggleBlur,
  onLikeProfile,
  onToggleFavorite,
  onViewProfile,
  onOpenChatWithPartner,
  onSwitchToAdmin,
}: DiscoverTabProps) {
  const t = getCopy(locale);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<FilterCriteria>(filters);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.city !== 'all') count += 1;
    if (filters.maritalStatus !== 'all') count += 1;
    if (filters.education !== 'all') count += 1;
    if (filters.minAge !== 20 || filters.maxAge !== 50) count += 1;
    return count;
  }, [filters]);

  const discoverableProfiles = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filters.verifiedOnly && p.accountStatus !== 'verified') return false;
      if (p.accountStatus === 'banned' || p.accountStatus === 'rejected') return false;
      if (p.id === currentUser.id) return false;
      if (p.gender === currentUser.gender) return false;
      if (blockedPartnerIds.has(p.id)) return false;
      if (p.age < filters.minAge || p.age > filters.maxAge) return false;

      if (filters.city !== 'all') {
        const cityObj = CITIES.find((c) => c.id === filters.city);
        if (cityObj && p.cityAr !== cityObj.ar && p.cityEn !== cityObj.en) return false;
      }

      if (filters.maritalStatus !== 'all' && p.maritalStatus !== filters.maritalStatus) {
        return false;
      }
      if (filters.education !== 'all' && p.education !== filters.education) {
        return false;
      }
      if (q) {
        const hay = `${p.fullNameAr} ${p.fullNameEn} ${p.cityAr} ${p.cityEn} ${p.professionAr} ${p.professionEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [profiles, currentUser, blockedPartnerIds, filters]);

  const activeModalProfile = selectedProfileId
    ? profiles.find((p) => p.id === selectedProfileId) ?? null
    : null;

  const openProfile = (profileId: string) => {
    setSelectedProfileId(profileId);
    onViewProfile(profileId);
  };

  const resetFilters = () => {
    onChangeFilters(DEFAULT_FILTERS);
    setDraftFilters(DEFAULT_FILTERS);
    setFilterSheetOpen(false);
  };

  const nameOf = (p: UserProfile) => (locale === 'ar' ? p.fullNameAr : p.fullNameEn);
  const cityOf = (p: UserProfile) => (locale === 'ar' ? p.cityAr : p.cityEn);
  const profOf = (p: UserProfile) => (locale === 'ar' ? p.professionAr : p.professionEn);
  const bioOf = (p: UserProfile) => (locale === 'ar' ? p.bioAr : p.bioEn);
  const timeOf = (p: UserProfile) => (locale === 'ar' ? p.marriageTimelineAr : p.marriageTimelineEn);

  const maritalOptions: Array<{ id: 'all' | MaritalStatus; label: string }> = [
    { id: 'all', label: t.all },
    { id: 'single', label: getMaritalLabel('single', currentUser.gender === 'male' ? 'female' : 'male', locale) },
    { id: 'divorced', label: getMaritalLabel('divorced', currentUser.gender === 'male' ? 'female' : 'male', locale) },
    { id: 'widowed', label: getMaritalLabel('widowed', currentUser.gender === 'male' ? 'female' : 'male', locale) },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F3] dark:bg-[#0E1713]">
      {/* Compact Sticky Header with Search & Filters */}
      <header className="shrink-0 bg-[#F5F6F3]/92 dark:bg-[#0E1713]/92 backdrop-blur-xl px-4 pt-3 pb-2.5 space-y-2.5 z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[13px] bg-white dark:bg-[#15221C] shadow-sm ring-1 ring-black/[0.04] dark:ring-white/10 flex items-center justify-center shrink-0">
              <MawaddaLogo size={22} primaryColor="#0F5132" accentColor="#C6A15B" />
            </div>
            <div>
              <h1 className="text-[20px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] leading-none">
                {t.discoverTitle}
              </h1>
              <p className="text-[11px] text-[#6C7C74] dark:text-[#8FA499] mt-0.5 tabular-nums">
                {discoverableProfiles.length} {t.verifiedProfiles}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToAdmin}
              aria-label={t.adminPanel}
              className="w-9 h-9 rounded-full bg-white dark:bg-[#15221C] text-[#9B7936] dark:text-[#E2C68A] shadow-sm ring-1 ring-black/[0.04] dark:ring-white/10 flex items-center justify-center cursor-pointer"
            >
              <ShieldCheck className="w-[17px] h-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftFilters(filters);
                setFilterSheetOpen(true);
              }}
              aria-label={t.filter}
              className={`relative w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                activeFilterCount > 0
                  ? 'bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416]'
                  : 'bg-white dark:bg-[#15221C] text-[#111C17] dark:text-[#EEF3F0] ring-1 ring-black/[0.04] dark:ring-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#C6A15B] text-[#082416] text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Clean Integrated Search Input */}
        <div className="relative flex items-center">
          <Search
            className={`w-4 h-4 text-[#7A8A82] absolute ${locale === 'ar' ? 'right-3.5' : 'left-3.5'} pointer-events-none`}
          />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
            placeholder={t.searchPlaceholder}
            className={`w-full min-h-[40px] ${
              locale === 'ar' ? 'pr-10 pl-8' : 'pl-10 pr-8'
            } rounded-2xl bg-white dark:bg-[#15221C] text-xs font-medium text-[#111C17] dark:text-[#EEF3F0] placeholder:text-[#7A8A82] ring-1 ring-black/[0.04] dark:ring-white/10 border-0 focus:ring-2 focus:ring-[#0F5132]/30`}
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, query: '' })}
              aria-label="Clear search"
              className={`absolute ${locale === 'ar' ? 'left-2.5' : 'right-2.5'} text-[#7A8A82] hover:text-[#111C17] dark:hover:text-white cursor-pointer`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Editorial Feed */}
      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-2 pb-28 space-y-5">
        {activeFilterCount > 0 && (
          <div className="flex items-center justify-between text-[11px] text-[#5C6D64] dark:text-[#96ABA0] px-1">
            <span className="tabular-nums">
              {filters.minAge}–{filters.maxAge} {t.yearsOld}
              {filters.city !== 'all'
                ? ` · ${CITIES.find((c) => c.id === filters.city)?.[locale]}`
                : ''}
              {filters.education !== 'all'
                ? ` · ${EDUCATION_LABELS[filters.education][locale]}`
                : ''}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#0F5132] dark:text-[#E2C68A] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.clearFilters}</span>
            </button>
          </div>
        )}

        {discoverableProfiles.length === 0 ? (
          <div className="card-elevated rounded-[30px] p-10 text-center space-y-3 mt-4">
            <p className="text-base font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
              {t.noResultsTitle}
            </p>
            <p className="text-xs text-[#6C7C74] dark:text-[#8FA499] leading-6">
              {t.noResultsDesc}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] px-6 rounded-2xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          discoverableProfiles.map((profile) => {
            const isMatched = matchedPartnerIds.has(profile.id);
            const isLiked = likedByMeIds.has(profile.id);
            const isSaved = favoriteIds.has(profile.id);

            return (
              <article
                key={profile.id}
                className="bg-white dark:bg-[#15221C] rounded-[30px] overflow-hidden card-hero-shadow ring-1 ring-black/[0.03] dark:ring-white/[0.06] animate-card-enter"
              >
                {/* Full-Bleed Portrait Hero */}
                <div
                  onClick={() => openProfile(profile.id)}
                  className="relative w-full aspect-[4/4.2] overflow-hidden cursor-pointer"
                >
                  <AvatarView
                    initials={profile.displayInitials}
                    name={nameOf(profile)}
                    avatarUrl={profile.avatarUrl}
                    tone={profile.avatarTone}
                    blurred={profile.photoBlurred}
                    size="hero"
                    shape="card"
                  />

                  <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/30 to-transparent" />

                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md text-white text-[11px] font-semibold ring-1 ring-white/15">
                      <MapPin className="w-3 h-3 text-[#E2C68A]" />
                      <span>{cityOf(profile)}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(profile.id);
                        }}
                        aria-label={t.favorite}
                        className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center ring-1 ring-white/20 transition-all cursor-pointer ${
                          isSaved
                            ? 'bg-[#C6A15B] text-[#082416]'
                            : 'bg-black/35 text-white hover:bg-black/50'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>

                      {profile.avatarUrl && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleBlur(profile.id);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md text-white text-[11px] font-semibold ring-1 ring-white/20 cursor-pointer"
                        >
                          {profile.photoBlurred ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>{t.showPhoto}</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>{t.blurPhoto}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Velvety Bottom Scrim */}
                  <div className="absolute inset-x-0 bottom-0 pt-20 pb-4 px-4 bg-gradient-to-t from-[#061C12]/94 via-[#061C12]/55 to-transparent text-white space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-[22px] font-extrabold leading-tight">
                        {nameOf(profile)}، <span className="tabular-nums">{profile.age}</span>
                      </h2>
                      <BadgeCheck className="w-5 h-5 text-[#E2C68A] shrink-0" fill="#0F5132" />
                    </div>
                    <p className="text-[13px] font-medium text-white/90 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[#E2C68A] shrink-0" />
                      <span className="truncate">{profOf(profile)}</span>
                    </p>
                    <p className="text-[11px] text-white/75">
                      {getMaritalLabel(profile.maritalStatus, profile.gender, locale)} ·{' '}
                      {EDUCATION_LABELS[profile.education][locale]} · {timeOf(profile)}
                    </p>
                  </div>
                </div>

                {/* Editorial Prompt Body & Action Bar */}
                <div className="p-4 space-y-3.5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-[#9B7936] dark:text-[#E2C68A]">
                      {t.aboutPrompt}
                    </p>
                    <p className="text-[13.5px] leading-6 text-[#26352D] dark:text-[#D1DDD6]">
                      {bioOf(profile)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openProfile(profile.id)}
                      className="min-h-[46px] px-4 rounded-2xl bg-[#F0F3F0] dark:bg-[#1C2D25] hover:bg-[#E4EAE6] dark:hover:bg-[#24392F] text-[#111C17] dark:text-[#EEF3F0] text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      {t.viewProfile}
                    </button>

                    {isMatched ? (
                      <button
                        type="button"
                        onClick={() => onOpenChatWithPartner(profile.id)}
                        className="flex-1 min-h-[46px] px-4 rounded-2xl bg-[#EAF2ED] dark:bg-[#1E3B2D] text-[#0F5132] dark:text-[#8EE0B5] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t.openChat}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onLikeProfile(profile.id)}
                        className={`flex-1 min-h-[46px] px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.985] cursor-pointer ${
                          isLiked
                            ? 'bg-[#FBF6EA] dark:bg-[#2A2418] text-[#9B7936] dark:text-[#E2C68A]'
                            : 'bg-[#0F5132] dark:bg-[#C6A15B] hover:bg-[#0A3B24] dark:hover:bg-[#D5B26E] text-white dark:text-[#082416] shadow-[0_10px_22px_-8px_rgba(15,81,50,0.45)]'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                        <span>{isLiked ? t.liked : t.like}</span>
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
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[3px] animate-fade-in">
          <button
            type="button"
            aria-label={t.cancel}
            className="flex-1 w-full cursor-pointer"
            onClick={() => setFilterSheetOpen(false)}
          />
          <div className="bg-white dark:bg-[#15221C] rounded-t-[32px] px-5 pt-3 pb-7 space-y-5 animate-sheet-up max-h-[82%] overflow-y-auto phone-scroll shadow-2xl">
            <div className="w-10 h-1 bg-[#D2DBD6] dark:bg-[#31443A] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
                {t.filtersTitle}
              </h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F3F5F3] dark:bg-[#1C2D25] flex items-center justify-center text-[#5C6D64] dark:text-[#9CB0A5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 bg-[#F5F6F3] dark:bg-[#1C2D25] rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#111C17] dark:text-[#EEF3F0]">{t.ageRange}</span>
                <span className="text-[#0F5132] dark:text-[#E2C68A] font-extrabold tabular-nums">
                  {draftFilters.minAge} – {draftFilters.maxAge} {t.yearsOld}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-[11px] text-[#6C7C74] dark:text-[#8FA499]">{t.from}</span>
                  <input
                    type="range"
                    min={18}
                    max={draftFilters.maxAge - 1}
                    value={draftFilters.minAge}
                    onChange={(e) =>
                      setDraftFilters({ ...draftFilters, minAge: Number(e.target.value) })
                    }
                    className="w-full accent-[#0F5132] dark:accent-[#C6A15B]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[#6C7C74] dark:text-[#8FA499]">{t.to}</span>
                  <input
                    type="range"
                    min={draftFilters.minAge + 1}
                    max={65}
                    value={draftFilters.maxAge}
                    onChange={(e) =>
                      setDraftFilters({ ...draftFilters, maxAge: Number(e.target.value) })
                    }
                    className="w-full accent-[#0F5132] dark:accent-[#C6A15B]"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]">
                {t.maritalStatus}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {maritalOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraftFilters({ ...draftFilters, maritalStatus: opt.id })}
                    className={`min-h-[40px] rounded-2xl text-xs font-bold cursor-pointer transition-colors ${
                      draftFilters.maritalStatus === opt.id
                        ? 'bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416]'
                        : 'bg-[#F3F5F3] dark:bg-[#1C2D25] text-[#4D5E55] dark:text-[#B9C8BF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]">
                  {t.cityLabel}
                </span>
                <select
                  value={draftFilters.city}
                  onChange={(e) => setDraftFilters({ ...draftFilters, city: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]"
                >
                  {CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city[locale]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]">
                  {t.educationLabel}
                </span>
                <select
                  value={draftFilters.education}
                  onChange={(e) =>
                    setDraftFilters({
                      ...draftFilters,
                      education: e.target.value as 'all' | EducationLevel,
                    })
                  }
                  className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-xs font-bold text-[#111C17] dark:text-[#EEF3F0]"
                >
                  <option value="all">{t.all}</option>
                  {(Object.keys(EDUCATION_LABELS) as EducationLevel[]).map((edu) => (
                    <option key={edu} value={edu}>
                      {EDUCATION_LABELS[edu][locale]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[48px] rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-[#4D5E55] dark:text-[#B9C8BF] text-xs font-bold cursor-pointer"
              >
                {t.reset}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeFilters(draftFilters);
                  setFilterSheetOpen(false);
                }}
                className="col-span-2 min-h-[48px] rounded-2xl bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] text-sm font-extrabold cursor-pointer"
              >
                {t.applyFilters}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Profile Sheet with Q&A Prompts */}
      {activeModalProfile && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-[3px] animate-fade-in">
          <div className="bg-[#F5F6F3] dark:bg-[#0E1713] rounded-t-[34px] overflow-hidden flex flex-col max-h-[90%] animate-sheet-up shadow-2xl">
            <div className="flex-1 overflow-y-auto phone-scroll pb-24">
              <div className="relative w-full aspect-[4/3.6]">
                <AvatarView
                  initials={activeModalProfile.displayInitials}
                  name={nameOf(activeModalProfile)}
                  avatarUrl={activeModalProfile.avatarUrl}
                  tone={activeModalProfile.avatarTone}
                  blurred={activeModalProfile.photoBlurred}
                  size="hero"
                  shape="card"
                />
                <div className="absolute top-3.5 inset-x-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedProfileId(null)}
                    className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {activeModalProfile.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => onToggleBlur(activeModalProfile.id)}
                      className="px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {activeModalProfile.photoBlurred ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t.showPhoto}</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{t.blurPhoto}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <div className="absolute inset-x-0 bottom-0 pt-16 pb-4 px-5 bg-gradient-to-t from-[#061C12]/94 via-[#061C12]/50 to-transparent text-white">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-2xl font-extrabold">
                      {nameOf(activeModalProfile)}،{' '}
                      <span className="tabular-nums">{activeModalProfile.age}</span>
                    </h2>
                    <BadgeCheck className="w-5 h-5 text-[#E2C68A]" fill="#0F5132" />
                  </div>
                  <p className="text-xs text-white/85">{profOf(activeModalProfile)}</p>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="card-elevated rounded-3xl p-4 grid grid-cols-2 gap-3 text-xs text-[#26352D] dark:text-[#D1DDD6]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#0F5132] dark:text-[#E2C68A]" />
                    <span className="font-bold">{cityOf(activeModalProfile)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#0F5132] dark:text-[#E2C68A]" />
                    <span className="font-bold">
                      {EDUCATION_LABELS[activeModalProfile.education][locale]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#9B7936] dark:text-[#E2C68A]" />
                    <span className="font-bold">
                      {getMaritalLabel(
                        activeModalProfile.maritalStatus,
                        activeModalProfile.gender,
                        locale
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#0F5132] dark:text-[#E2C68A]" />
                    <span className="font-bold truncate">{timeOf(activeModalProfile)}</span>
                  </div>
                </div>

                <div className="card-elevated rounded-3xl p-4 space-y-1">
                  <p className="text-[11px] font-bold text-[#9B7936] dark:text-[#E2C68A]">
                    {t.aboutPrompt}
                  </p>
                  <p className="text-[13.5px] leading-7 text-[#1C2A23] dark:text-[#EEF3F0]">
                    {bioOf(activeModalProfile)}
                  </p>
                </div>

                {activeModalProfile.prompts.map((prompt) => (
                  <div key={prompt.id} className="card-elevated rounded-3xl p-4 space-y-1.5">
                    <p className="text-[11px] font-bold text-[#9B7936] dark:text-[#E2C68A]">
                      {locale === 'ar' ? prompt.questionAr : prompt.questionEn}
                    </p>
                    <p className="text-[14px] leading-7 font-semibold text-[#111C17] dark:text-[#EEF3F0]">
                      {locale === 'ar' ? prompt.answerAr : prompt.answerEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-white dark:from-[#15221C] via-white/95 dark:via-[#15221C]/95 to-transparent flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleFavorite(activeModalProfile.id)}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer ${
                  favoriteIds.has(activeModalProfile.id)
                    ? 'bg-[#C6A15B] text-[#082416]'
                    : 'bg-[#F0F3F0] dark:bg-[#1C2D25] text-[#4D5E55] dark:text-[#B9C8BF]'
                }`}
              >
                <Bookmark
                  className="w-5 h-5"
                  fill={favoriteIds.has(activeModalProfile.id) ? 'currentColor' : 'none'}
                />
              </button>

              {matchedPartnerIds.has(activeModalProfile.id) ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = activeModalProfile.id;
                    setSelectedProfileId(null);
                    onOpenChatWithPartner(id);
                  }}
                  className="flex-1 min-h-[50px] rounded-2xl bg-[#0F5132] text-white text-sm font-extrabold cursor-pointer"
                >
                  {t.openChat}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const id = activeModalProfile.id;
                    setSelectedProfileId(null);
                    onLikeProfile(id);
                  }}
                  className="flex-1 min-h-[50px] rounded-2xl bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Heart
                    className="w-4 h-4"
                    fill={likedByMeIds.has(activeModalProfile.id) ? 'currentColor' : 'none'}
                  />
                  <span>
                    {likedByMeIds.has(activeModalProfile.id) ? t.liked : t.like}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
