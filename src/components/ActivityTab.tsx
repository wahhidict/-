import { useMemo } from 'react';
import {
  Heart,
  X,
  MessageCircle,
  Bookmark,
  Eye,
  BadgeCheck,
} from 'lucide-react';
import { getMaritalLabel } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import {
  ActivitySegment,
  ChatMatch,
  Locale,
  ProfileVisit,
  UserProfile,
} from '../types/models';
import { AvatarView } from './AvatarView';

interface ActivityTabProps {
  locale: Locale;
  currentUser: UserProfile;
  profiles: UserProfile[];
  segment: ActivitySegment;
  onChangeSegment: (segment: ActivitySegment) => void;
  likedMeIds: string[];
  favoriteIds: string[];
  visits: ProfileVisit[];
  matches: ChatMatch[];
  blockedPartnerIds: Set<string>;
  onLikeBack: (profileId: string) => void;
  onDismissLike: (profileId: string) => void;
  onToggleFavorite: (profileId: string) => void;
  onOpenChatWithPartner: (partnerId: string) => void;
}

export function ActivityTab({
  locale,
  currentUser,
  profiles,
  segment,
  onChangeSegment,
  likedMeIds,
  favoriteIds,
  visits,
  matches,
  blockedPartnerIds,
  onLikeBack,
  onDismissLike,
  onToggleFavorite,
  onOpenChatWithPartner,
}: ActivityTabProps) {
  const t = getCopy(locale);

  const profileById = useMemo(() => {
    const map = new Map<string, UserProfile>();
    profiles.forEach((p) => map.set(p.id, p));
    return map;
  }, [profiles]);

  const likedMeProfiles = useMemo(
    () =>
      likedMeIds
        .map((id) => profileById.get(id))
        .filter(
          (p): p is UserProfile =>
            Boolean(p) &&
            p!.gender !== currentUser.gender &&
            !blockedPartnerIds.has(p!.id) &&
            !matches.some((m) => m.partnerId === p!.id && !m.isBlocked)
        ),
    [likedMeIds, profileById, currentUser.gender, blockedPartnerIds, matches]
  );

  const favoriteProfiles = useMemo(
    () =>
      favoriteIds
        .map((id) => profileById.get(id))
        .filter(
          (p): p is UserProfile => Boolean(p) && !blockedPartnerIds.has(p!.id)
        ),
    [favoriteIds, profileById, blockedPartnerIds]
  );

  const activeMatches = useMemo(
    () => matches.filter((m) => !m.isBlocked && !blockedPartnerIds.has(m.partnerId)),
    [matches, blockedPartnerIds]
  );

  const visibleVisits = useMemo(
    () =>
      visits.filter((v) => {
        const otherId = v.visitorId === currentUser.id ? v.visitedId : v.visitorId;
        return profileById.has(otherId) && !blockedPartnerIds.has(otherId);
      }),
    [visits, currentUser.id, profileById, blockedPartnerIds]
  );

  const nameOf = (p: UserProfile) => (locale === 'ar' ? p.fullNameAr : p.fullNameEn);
  const cityOf = (p: UserProfile) => (locale === 'ar' ? p.cityAr : p.cityEn);
  const profOf = (p: UserProfile) => (locale === 'ar' ? p.professionAr : p.professionEn);

  const segments: Array<{ id: ActivitySegment; label: string; count: number }> = [
    { id: 'liked_me', label: t.segLikedMe, count: likedMeProfiles.length },
    { id: 'matches', label: t.segMatches, count: activeMatches.length },
    { id: 'favorites', label: t.segFavorites, count: favoriteProfiles.length },
    { id: 'visits', label: t.segVisits, count: visibleVisits.length },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F3] dark:bg-[#0E1713]">
      <header className="shrink-0 bg-[#F5F6F3]/92 dark:bg-[#0E1713]/92 backdrop-blur-xl px-4 pt-3 pb-2.5 space-y-3 z-20">
        <h1 className="text-[24px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] leading-tight">
          {t.activityTitle}
        </h1>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {segments.map((seg) => {
            const active = segment === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => onChangeSegment(seg.id)}
                className={`min-h-[36px] px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416]'
                    : 'bg-white dark:bg-[#15221C] text-[#5C6D64] dark:text-[#96ABA0] ring-1 ring-black/[0.04] dark:ring-white/10'
                }`}
              >
                <span>{seg.label}</span>
                <span className="tabular-nums text-[10px] opacity-85">({seg.count})</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-1 pb-28 space-y-3.5">
        {/* Liked Me */}
        {segment === 'liked_me' &&
          (likedMeProfiles.length === 0 ? (
            <div className="card-elevated rounded-[28px] p-10 text-center text-xs text-[#6C7C74] dark:text-[#8FA499] mt-3">
              {t.emptyLikedMe}
            </div>
          ) : (
            likedMeProfiles.map((p) => (
              <article
                key={p.id}
                className="card-elevated rounded-[26px] p-4 space-y-3.5 animate-card-enter"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#C6A15B] to-[#0F5132]">
                    <AvatarView
                      initials={p.displayInitials}
                      name={nameOf(p)}
                      avatarUrl={p.avatarUrl}
                      tone={p.avatarTone}
                      blurred={p.photoBlurred}
                      size="lg"
                      className="ring-2 ring-white dark:ring-[#15221C]"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1">
                      <h2 className="text-[15px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] truncate">
                        {nameOf(p)}
                      </h2>
                      <BadgeCheck className="w-4 h-4 text-[#E2C68A] shrink-0" fill="#0F5132" />
                    </div>
                    <p className="text-xs text-[#4D5E55] dark:text-[#B9C8BF] truncate">
                      {profOf(p)}
                    </p>
                    <p className="text-[11px] text-[#708078] dark:text-[#8FA499]">
                      <span className="tabular-nums">{p.age}</span> · {cityOf(p)} ·{' '}
                      {getMaritalLabel(p.maritalStatus, p.gender, locale)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDismissLike(p.id)}
                    aria-label={t.pass}
                    className="w-11 h-11 rounded-2xl bg-[#F0F3F0] dark:bg-[#1C2D25] text-[#5C6D64] dark:text-[#96ABA0] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onLikeBack(p.id)}
                    className="flex-1 min-h-[44px] rounded-2xl bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Heart className="w-4 h-4" fill="currentColor" />
                    <span>{t.likeBack}</span>
                  </button>
                </div>
              </article>
            ))
          ))}

        {/* Matches */}
        {segment === 'matches' &&
          (activeMatches.length === 0 ? (
            <div className="card-elevated rounded-[28px] p-10 text-center text-xs text-[#6C7C74] dark:text-[#8FA499] mt-3">
              {t.emptyMatches}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {activeMatches.map((m) => {
                const partner = profileById.get(m.partnerId);
                if (!partner) return null;
                return (
                  <div
                    key={m.id}
                    className="card-elevated rounded-[24px] overflow-hidden animate-card-enter"
                  >
                    <div className="relative aspect-[4/4.2]">
                      <AvatarView
                        initials={partner.displayInitials}
                        name={nameOf(partner)}
                        avatarUrl={partner.avatarUrl}
                        tone={partner.avatarTone}
                        blurred={partner.photoBlurred}
                        size="hero"
                        shape="card"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 to-transparent text-white">
                        <p className="text-xs font-extrabold truncate">
                          {nameOf(partner)}، {partner.age}
                        </p>
                        <p className="text-[10px] text-white/75 truncate">{cityOf(partner)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenChatWithPartner(partner.id)}
                      className="w-full min-h-[40px] text-[11px] font-extrabold text-[#0F5132] dark:text-[#E2C68A] flex items-center justify-center gap-1.5 hover:bg-[#EAF2ED] dark:hover:bg-[#1C2D25] transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t.openChat}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}

        {/* Favorites */}
        {segment === 'favorites' &&
          (favoriteProfiles.length === 0 ? (
            <div className="card-elevated rounded-[28px] p-10 text-center text-xs text-[#6C7C74] dark:text-[#8FA499] mt-3">
              {t.emptyFavorites}
            </div>
          ) : (
            favoriteProfiles.map((p) => (
              <article
                key={p.id}
                className="card-elevated rounded-[24px] p-3.5 flex items-center gap-3 animate-card-enter"
              >
                <AvatarView
                  initials={p.displayInitials}
                  name={nameOf(p)}
                  avatarUrl={p.avatarUrl}
                  tone={p.avatarTone}
                  blurred={p.photoBlurred}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-extrabold text-[#111C17] dark:text-[#EEF3F0] truncate">
                    {nameOf(p)}
                  </h2>
                  <p className="text-[11px] text-[#6C7C74] dark:text-[#8FA499] truncate">
                    {profOf(p)} · {cityOf(p)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(p.id)}
                  aria-label="Remove saved"
                  className="w-9 h-9 rounded-xl bg-[#FBF6EA] dark:bg-[#2A2418] text-[#C6A15B] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Bookmark className="w-4 h-4" fill="currentColor" />
                </button>
              </article>
            ))
          ))}

        {/* Visits Log */}
        {segment === 'visits' &&
          (visibleVisits.length === 0 ? (
            <div className="card-elevated rounded-[28px] p-10 text-center text-xs text-[#6C7C74] dark:text-[#8FA499] mt-3">
              {t.emptyVisits}
            </div>
          ) : (
            <div className="card-elevated rounded-[26px] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
              {visibleVisits.map((v) => {
                const isIncoming = v.visitedId === currentUser.id;
                const other = profileById.get(isIncoming ? v.visitorId : v.visitedId);
                if (!other) return null;
                return (
                  <div key={v.id} className="p-3.5 flex items-center gap-3">
                    <AvatarView
                      initials={other.displayInitials}
                      name={nameOf(other)}
                      avatarUrl={other.avatarUrl}
                      tone={other.avatarTone}
                      blurred={other.photoBlurred}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-extrabold text-[#111C17] dark:text-[#EEF3F0] truncate">
                        {nameOf(other)}
                      </p>
                      <p className="text-[11px] text-[#6C7C74] dark:text-[#8FA499] flex items-center gap-1">
                        <Eye className="w-3 h-3 text-[#C6A15B]" />
                        <span>{isIncoming ? t.visitedYou : t.youVisited}</span>
                      </p>
                    </div>
                    <span className="text-[10.5px] text-[#7A8A82] shrink-0">
                      {locale === 'ar' ? v.visitedAtAr : v.visitedAtEn}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
      </div>
    </div>
  );
}
