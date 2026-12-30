import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CITIES,
  CURRENT_DEMO_USERS,
  INITIAL_FAVORITE_IDS,
  INITIAL_LIKED_ME_IDS,
  INITIAL_MATCHES,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILES,
  INITIAL_REPORTS,
  INITIAL_VISITS,
  POLITE_AUTO_REPLIES,
} from './data/mockData';
import {
  ActivitySegment,
  AppNotification,
  ChatMatch,
  ChatMessage,
  EducationLevel,
  FilterCriteria,
  Gender,
  Locale,
  MainTab,
  ModerationReport,
  PrivacySettings,
  ProfileVisit,
  ThemeMode,
  ToastNotice,
  UserProfile,
  UserRole,
} from './types/models';
import {
  playMatchSound,
  playMessageReceivedSound,
  playMessageSentSound,
} from './utils/sound';
import { PhoneFrame } from './components/PhoneFrame';
import { OnboardingScreen } from './components/OnboardingScreen';
import { BottomNav } from './components/BottomNav';
import { DiscoverTab } from './components/DiscoverTab';
import { ActivityTab } from './components/ActivityTab';
import { ChatsTab } from './components/ChatsTab';
import { NotificationsTab } from './components/NotificationsTab';
import { ProfileTab } from './components/ProfileTab';
import { AdminDashboard } from './components/AdminDashboard';
import { MatchCelebrationModal } from './components/MatchCelebrationModal';
import { ExportBlueprintModal } from './components/ExportBlueprintModal';
import { Toast } from './components/Toast';

const DEFAULT_FILTERS: FilterCriteria = {
  query: '',
  minAge: 20,
  maxAge: 50,
  city: 'all',
  maritalStatus: 'all',
  education: 'all',
  verifiedOnly: true,
};

function formatTime(locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return locale === 'ar' ? 'الآن' : 'Now';
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>('ar');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('user');
  const [activeTab, setActiveTab] = useState<MainTab>('discover');
  const [activitySegment, setActivitySegment] = useState<ActivitySegment>('liked_me');
  const [demoGender, setDemoGender] = useState<Gender>('male');

  const [currentUsersMap, setCurrentUsersMap] = useState<Record<Gender, UserProfile>>(
    CURRENT_DEMO_USERS
  );
  const [profiles, setProfiles] = useState<UserProfile[]>(INITIAL_PROFILES);
  const [likedByMeIds, setLikedByMeIds] = useState<string[]>([]);
  const [likedMeIds, setLikedMeIds] = useState<string[]>(INITIAL_LIKED_ME_IDS);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(INITIAL_FAVORITE_IDS);
  const [visits, setVisits] = useState<ProfileVisit[]>(INITIAL_VISITS);
  const [matches, setMatches] = useState<ChatMatch[]>(INITIAL_MATCHES);
  const [messagesByMatch, setMessagesByMatch] =
    useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [reports, setReports] = useState<ModerationReport[]>(INITIAL_REPORTS);
  const [blockedPartnerIds, setBlockedPartnerIds] = useState<string[]>([]);
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    soundEnabled: true,
    readReceipts: true,
    showOnlineStatus: true,
  });

  const [filters, setFilters] = useState<FilterCriteria>(DEFAULT_FILTERS);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [celebratedMatchPartner, setCelebratedMatchPartner] =
    useState<UserProfile | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const replyTimersRef = useRef<number[]>([]);

  const currentUser = currentUsersMap[demoGender];

  // Sync <html> dir, lang, and Tailwind v4 .dark class
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      replyTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'emerald') => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({ id: String(Date.now()), message, tone });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
    },
    []
  );

  // Deduplicated notification helper
  const pushNotification = useCallback((notif: Omit<AppNotification, 'id'>) => {
    setNotifications((prev) => {
      if (prev.some((n) => n.dedupeKey === notif.dedupeKey)) return prev;
      return [{ ...notif, id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }, ...prev];
    });
  }, []);

  const blockedSet = useMemo(() => new Set(blockedPartnerIds), [blockedPartnerIds]);
  const likedByMeSet = useMemo(() => new Set(likedByMeIds), [likedByMeIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const matchedPartnerIds = useMemo(() => {
    const s = new Set<string>();
    matches.forEach((m) => {
      if (!m.isBlocked && !blockedSet.has(m.partnerId)) s.add(m.partnerId);
    });
    return s;
  }, [matches, blockedSet]);

  const userMatches = useMemo(
    () =>
      matches.filter(
        (m) => !m.isBlocked && !blockedSet.has(m.partnerId)
      ),
    [matches, blockedSet]
  );

  const blockedUsersList = useMemo(
    () => profiles.filter((p) => blockedSet.has(p.id)),
    [profiles, blockedSet]
  );

  const unreadChatsCount = useMemo(
    () => userMatches.reduce((sum, m) => sum + m.unreadCount, 0),
    [userMatches]
  );
  const unreadAlertsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );
  const likedMeCount = useMemo(
    () =>
      likedMeIds.filter((id) => {
        const p = profiles.find((pr) => pr.id === id);
        return p && p.gender !== currentUser.gender && !blockedSet.has(id) && !matchedPartnerIds.has(id);
      }).length,
    [likedMeIds, profiles, currentUser.gender, blockedSet, matchedPartnerIds]
  );

  const createMatchWithPartner = useCallback(
    (partnerId: string) => {
      const partner = profiles.find((p) => p.id === partnerId);
      if (!partner) return null;

      const existing = matches.find((m) => m.partnerId === partnerId && !m.isBlocked);
      if (existing) return existing.id;

      const matchId = `match-${Date.now()}`;
      const nowLabel = formatTime(locale);
      const welcomeSys =
        locale === 'ar'
          ? 'تم فتح قناة المحادثة الآمنة بعد التوافق المتبادل.'
          : 'Secure chat unlocked after your mutual match.';

      setMatches((prev) => [
        {
          id: matchId,
          userIds: [currentUser.id, partnerId],
          partnerId,
          matchedAt: nowLabel,
          lastMessagePreview: welcomeSys,
          lastMessageAt: nowLabel,
          unreadCount: 0,
        },
        ...prev,
      ]);

      setMessagesByMatch((prev) => ({
        ...prev,
        [matchId]: [
          {
            id: `sys-${Date.now()}`,
            matchId,
            senderId: 'system',
            text: welcomeSys,
            timestamp: nowLabel,
            isSystem: true,
          },
        ],
      }));

      pushNotification({
        dedupeKey: `match-${partnerId}`,
        type: 'match',
        titleAr: `توافق متبادل مع ${partner.fullNameAr}`,
        titleEn: `Mutual match with ${partner.fullNameEn}`,
        bodyAr: 'يمكنكما بدء المحادثة الفورية الآن.',
        bodyEn: 'You can start chatting now.',
        timeAr: 'الآن',
        timeEn: 'Just now',
        isRead: false,
        targetTab: 'chats',
        targetMatchId: matchId,
        actorId: partnerId,
      });

      playMatchSound(privacy.soundEnabled);
      setCelebratedMatchPartner(partner);
      return matchId;
    },
    [profiles, matches, currentUser.id, locale, pushNotification, privacy.soundEnabled]
  );

  const handleLikeProfile = (profileId: string) => {
    if (likedByMeSet.has(profileId) || matchedPartnerIds.has(profileId)) return;
    setLikedByMeIds((prev) => [...prev, profileId]);
    const partner = profiles.find((p) => p.id === profileId);

    // If they already liked us -> Mutual Match!
    if (likedMeIds.includes(profileId)) {
      createMatchWithPartner(profileId);
    } else {
      showToast(
        locale === 'ar'
          ? `تم إرسال الإعجاب إلى ${partner?.fullNameAr ?? ''}`
          : `Sent a like to ${partner?.fullNameEn ?? ''}`,
        'emerald'
      );
    }
  };

  const handleToggleFavorite = (profileId: string) => {
    const exists = favoriteSet.has(profileId);
    setFavoriteIds((prev) =>
      exists ? prev.filter((id) => id !== profileId) : [profileId, ...prev]
    );
    showToast(
      locale === 'ar'
        ? exists
          ? 'تمت الإزالة من المفضلة'
          : 'تم الحفظ في المفضلة'
        : exists
        ? 'Removed from saved'
        : 'Saved to favorites',
      'gold'
    );
  };

  const handleRecordVisit = (profileId: string) => {
    setVisits((prev) => {
      if (prev[0]?.visitedId === profileId && prev[0]?.visitorId === currentUser.id) return prev;
      return [
        {
          id: `vis-${Date.now()}`,
          visitorId: currentUser.id,
          visitedId: profileId,
          visitedAtAr: 'الآن',
          visitedAtEn: 'Just now',
        },
        ...prev.slice(0, 19),
      ];
    });
  };

  const handleOpenChatWithPartner = (partnerId: string) => {
    const match = matches.find((m) => m.partnerId === partnerId && !m.isBlocked);
    if (!match) return;
    setCelebratedMatchPartner(null);
    setActiveMatchId(match.id);
    setMatches((prev) => prev.map((m) => (m.id === match.id ? { ...m, unreadCount: 0 } : m)));
    setMessagesByMatch((prev) => ({
      ...prev,
      [match.id]: (prev[match.id] ?? []).map((msg) => ({ ...msg, isRead: true })),
    }));
    setActiveTab('chats');
  };

  const handleSelectMatch = (matchId: string | null) => {
    setActiveMatchId(matchId);
    if (matchId) {
      setMatches((prev) => prev.map((m) => (m.id === matchId ? { ...m, unreadCount: 0 } : m)));
      setMessagesByMatch((prev) => ({
        ...prev,
        [matchId]: (prev[matchId] ?? []).map((msg) => ({ ...msg, isRead: true })),
      }));
    }
  };

  const handleSendMessage = (matchId: string, text: string) => {
    const timeLabel = formatTime(locale);
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const match = matches.find((m) => m.id === matchId);

    setMessagesByMatch((prev) => ({
      ...prev,
      [matchId]: [
        ...(prev[matchId] ?? []),
        { id: msgId, matchId, senderId: currentUser.id, text, timestamp: timeLabel, isRead: false },
      ],
    }));
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, lastMessagePreview: text, lastMessageAt: timeLabel } : m
      )
    );
    playMessageSentSound(privacy.soundEnabled);

    // Simulated polite reply + read receipt update
    if (match) {
      const readTimer = window.setTimeout(() => {
        setMessagesByMatch((prev) => ({
          ...prev,
          [matchId]: (prev[matchId] ?? []).map((m) =>
            m.id === msgId ? { ...m, isRead: true } : m
          ),
        }));
      }, 650);
      replyTimersRef.current.push(readTimer);

      const replies = POLITE_AUTO_REPLIES[locale];
      const idx = (messagesByMatch[matchId]?.length ?? 0) % replies.length;
      const replyTimer = window.setTimeout(() => {
        const replyText = replies[idx];
        const replyTime = formatTime(locale);
        const partner = profiles.find((p) => p.id === match.partnerId);

        setMessagesByMatch((prev) => {
          const list = prev[matchId] ?? [];
          if (list.some((m) => m.text === replyText)) return prev;
          playMessageReceivedSound(privacy.soundEnabled);
          return {
            ...prev,
            [matchId]: [
              ...list,
              {
                id: `rep-${Date.now()}`,
                matchId,
                senderId: match.partnerId,
                text: replyText,
                timestamp: replyTime,
                isRead: true,
              },
            ],
          };
        });

        setMatches((prev) =>
          prev.map((m) =>
            m.id === matchId
              ? { ...m, lastMessagePreview: replyText, lastMessageAt: replyTime }
              : m
          )
        );

        if (partner) {
          pushNotification({
            dedupeKey: `msg-${matchId}-${replyText.slice(0, 12)}`,
            type: 'message',
            titleAr: `رسالة من ${partner.fullNameAr}`,
            titleEn: `Message from ${partner.fullNameEn}`,
            bodyAr: replyText,
            bodyEn: replyText,
            timeAr: 'الآن',
            timeEn: 'Just now',
            isRead: activeTab === 'chats' && activeMatchId === matchId,
            targetTab: 'chats',
            targetMatchId: matchId,
            actorId: partner.id,
          });
        }
      }, 1350);
      replyTimersRef.current.push(replyTimer);
    }
  };

  const handleBlockPartner = (matchId: string, partnerId: string) => {
    setBlockedPartnerIds((prev) => (prev.includes(partnerId) ? prev : [...prev, partnerId]));
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, isBlocked: true } : m))
    );
    showToast(
      locale === 'ar'
        ? 'تم حظر المستخدم وإخفاء التفاعل بهدوء'
        : 'User blocked and hidden cleanly',
      'danger'
    );
  };

  const handleUnblockUser = (userId: string) => {
    setBlockedPartnerIds((prev) => prev.filter((id) => id !== userId));
    setMatches((prev) =>
      prev.map((m) => (m.partnerId === userId ? { ...m, isBlocked: false } : m))
    );
    showToast(
      locale === 'ar' ? 'تم إلغاء الحظر بنجاح' : 'User unblocked successfully',
      'emerald'
    );
  };

  const handleCreateAccount = (payload: {
    fullName: string;
    age: number;
    gender: Gender;
    cityId: string;
    profession: string;
    education: EducationLevel;
    bio: string;
  }) => {
    const cityObj = CITIES.find((c) => c.id === payload.cityId) ?? CITIES[1];
    const initials = payload.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join(' ');
    const newProfile: UserProfile = {
      id: payload.gender === 'male' ? 'user-current-m' : 'user-current-f',
      fullNameAr: payload.fullName,
      fullNameEn: payload.fullName,
      displayInitials: initials || 'م',
      age: payload.age,
      gender: payload.gender,
      cityAr: cityObj.ar,
      cityEn: cityObj.en,
      professionAr: payload.profession,
      professionEn: payload.profession,
      maritalStatus: 'single',
      education: payload.education,
      bioAr: payload.bio,
      bioEn: payload.bio,
      marriageTimelineAr: 'خلال سنة واحدة',
      marriageTimelineEn: 'Within 1 year',
      avatarTone: '#0F5132',
      photoBlurred: payload.gender === 'female',
      accountStatus: 'verified',
      joinedAt: new Date().toISOString().slice(0, 10),
      prompts: [],
    };
    setDemoGender(payload.gender);
    setCurrentUsersMap((prev) => ({ ...prev, [payload.gender]: newProfile }));
    setRole('user');
    setIsAuthenticated(true);
    setActiveTab('discover');
    showToast(
      locale === 'ar' ? 'تم إنشاء حسابك وتفعيله بنجاح' : 'Account created successfully',
      'emerald'
    );
  };

  const handleOpenNotification = (notif: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
    );
    if (notif.targetTab === 'activity' && notif.targetActivitySegment) {
      setActivitySegment(notif.targetActivitySegment);
    }
    if (notif.targetTab === 'chats' && notif.targetMatchId) {
      handleSelectMatch(notif.targetMatchId);
    }
    setActiveTab(notif.targetTab);
  };

  const handleResetDemo = () => {
    replyTimersRef.current.forEach((t) => window.clearTimeout(t));
    replyTimersRef.current = [];
    setCurrentUsersMap(CURRENT_DEMO_USERS);
    setProfiles(INITIAL_PROFILES);
    setLikedByMeIds([]);
    setLikedMeIds(INITIAL_LIKED_ME_IDS);
    setFavoriteIds(INITIAL_FAVORITE_IDS);
    setVisits(INITIAL_VISITS);
    setMatches(INITIAL_MATCHES);
    setMessagesByMatch(INITIAL_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setReports(INITIAL_REPORTS);
    setBlockedPartnerIds([]);
    setFilters(DEFAULT_FILTERS);
    setActiveMatchId(null);
    setActiveTab('discover');
    showToast(locale === 'ar' ? 'تمت إعادة ضبط البيانات' : 'Demo data reset', 'neutral');
  };

  return (
    <>
      <PhoneFrame
        locale={locale}
        theme={theme}
        isAuthenticated={isAuthenticated}
        role={role}
        isDarkStatus={!isAuthenticated}
        onToggleLocale={() => setLocale((l) => (l === 'ar' ? 'en' : 'ar'))}
        onToggleTheme={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
        onQuickSwitchRole={(r) => {
          setIsAuthenticated(true);
          setRole(r);
          setActiveMatchId(null);
        }}
        onResetDemo={handleResetDemo}
        onOpenExport={() => setExportModalOpen(true)}
        onReturnToOnboarding={() => {
          setIsAuthenticated(false);
          setActiveMatchId(null);
        }}
      >
        <Toast notice={toast} />

        {!isAuthenticated ? (
          <OnboardingScreen
            locale={locale}
            theme={theme}
            selectedGender={demoGender}
            onToggleLocale={() => setLocale((l) => (l === 'ar' ? 'en' : 'ar'))}
            onToggleTheme={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
            onSelectGender={setDemoGender}
            onLogin={(targetRole) => {
              setRole(targetRole);
              setIsAuthenticated(true);
              setActiveMatchId(null);
            }}
            onCreateAccount={handleCreateAccount}
          />
        ) : role === 'admin' ? (
          <AdminDashboard
            locale={locale}
            profiles={profiles}
            activeMatchesCount={matches.filter((m) => !m.isBlocked).length}
            reports={reports}
            onApproveUser={(uid) => {
              setProfiles((prev) =>
                prev.map((p) => (p.id === uid ? { ...p, accountStatus: 'verified' } : p))
              );
              showToast(locale === 'ar' ? 'تم توثيق الحساب وتفعيله' : 'Account verified', 'emerald');
            }}
            onRejectUser={(uid) => {
              setProfiles((prev) =>
                prev.map((p) => (p.id === uid ? { ...p, accountStatus: 'rejected' } : p))
              );
              showToast(locale === 'ar' ? 'تم رفض الطلب' : 'Request rejected', 'neutral');
            }}
            onBanUser={(rid, uid) => {
              setProfiles((prev) =>
                prev.map((p) => (p.id === uid ? { ...p, accountStatus: 'banned' } : p))
              );
              setReports((prev) =>
                prev.map((r) => (r.id === rid ? { ...r, status: 'banned' } : r))
              );
              setMatches((prev) =>
                prev.map((m) => (m.partnerId === uid ? { ...m, isBlocked: true } : m))
              );
              showToast(locale === 'ar' ? 'تم حظر الحساب نهائياً' : 'User banned permanently', 'danger');
            }}
            onDismissReport={(rid) => {
              setReports((prev) =>
                prev.map((r) => (r.id === rid ? { ...r, status: 'dismissed' } : r))
              );
              showToast(locale === 'ar' ? 'تم إغلاق البلاغ' : 'Report dismissed', 'neutral');
            }}
            onSwitchToUser={() => {
              setRole('user');
              setActiveMatchId(null);
            }}
            onOpenExportModal={() => setExportModalOpen(true)}
          />
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {activeTab === 'discover' && (
                <DiscoverTab
                  locale={locale}
                  currentUser={currentUser}
                  profiles={profiles}
                  likedByMeIds={likedByMeSet}
                  favoriteIds={favoriteSet}
                  matchedPartnerIds={matchedPartnerIds}
                  blockedPartnerIds={blockedSet}
                  filters={filters}
                  onChangeFilters={setFilters}
                  onToggleBlur={(pid) =>
                    setProfiles((prev) =>
                      prev.map((p) =>
                        p.id === pid ? { ...p, photoBlurred: !p.photoBlurred } : p
                      )
                    )
                  }
                  onLikeProfile={handleLikeProfile}
                  onToggleFavorite={handleToggleFavorite}
                  onViewProfile={handleRecordVisit}
                  onOpenChatWithPartner={handleOpenChatWithPartner}
                  onSwitchToAdmin={() => {
                    setRole('admin');
                    setActiveMatchId(null);
                  }}
                />
              )}

              {activeTab === 'activity' && (
                <ActivityTab
                  locale={locale}
                  currentUser={currentUser}
                  profiles={profiles}
                  segment={activitySegment}
                  onChangeSegment={setActivitySegment}
                  likedMeIds={likedMeIds}
                  favoriteIds={favoriteIds}
                  visits={visits}
                  matches={matches}
                  blockedPartnerIds={blockedSet}
                  onLikeBack={handleLikeProfile}
                  onDismissLike={(pid) => setLikedMeIds((prev) => prev.filter((id) => id !== pid))}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenChatWithPartner={handleOpenChatWithPartner}
                />
              )}

              {activeTab === 'chats' && (
                <ChatsTab
                  locale={locale}
                  currentUser={currentUser}
                  profiles={profiles}
                  matches={userMatches}
                  messagesByMatch={messagesByMatch}
                  activeMatchId={activeMatchId}
                  soundEnabled={privacy.soundEnabled}
                  readReceiptsEnabled={privacy.readReceipts}
                  onToggleSound={() =>
                    setPrivacy((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
                  }
                  onSelectMatch={handleSelectMatch}
                  onSendMessage={handleSendMessage}
                  onBlockPartner={handleBlockPartner}
                  onReportPartner={(_mid, partner, reason, snippet) => {
                    setReports((prev) => [
                      {
                        id: `rep-${Date.now()}`,
                        reporterId: currentUser.id,
                        reporterName: locale === 'ar' ? currentUser.fullNameAr : currentUser.fullNameEn,
                        reportedUserId: partner.id,
                        reportedUserName: locale === 'ar' ? partner.fullNameAr : partner.fullNameEn,
                        reportedUserCity: locale === 'ar' ? partner.cityAr : partner.cityEn,
                        reportedUserProfession: locale === 'ar' ? partner.professionAr : partner.professionEn,
                        reason,
                        messageSnippet: snippet,
                        createdAt: locale === 'ar' ? 'الآن' : 'Just now',
                        status: 'open',
                      },
                      ...prev,
                    ]);
                    showToast(
                      locale === 'ar'
                        ? 'تم إرسال البلاغ بسرية لفريق الإشراف'
                        : 'Report submitted confidentially',
                      'gold'
                    );
                  }}
                />
              )}

              {activeTab === 'notifications' && (
                <NotificationsTab
                  locale={locale}
                  notifications={notifications}
                  onOpenNotification={handleOpenNotification}
                  onMarkAllRead={() =>
                    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                  }
                />
              )}

              {activeTab === 'profile' && (
                <ProfileTab
                  locale={locale}
                  theme={theme}
                  currentUser={currentUser}
                  blockedUsers={blockedUsersList}
                  privacy={privacy}
                  onUpdatePrivacy={setPrivacy}
                  onToggleLocale={() => setLocale((l) => (l === 'ar' ? 'en' : 'ar'))}
                  onToggleTheme={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
                  onUpdateProfile={(next) => {
                    setCurrentUsersMap((prev) => ({ ...prev, [next.gender]: next }));
                    showToast(
                      locale === 'ar' ? 'تم حفظ التغييرات' : 'Changes saved',
                      'emerald'
                    );
                  }}
                  onUnblockUser={handleUnblockUser}
                  onOpenExportModal={() => setExportModalOpen(true)}
                  onSwitchToAdmin={() => {
                    setRole('admin');
                    setActiveMatchId(null);
                  }}
                  onLogout={() => {
                    setIsAuthenticated(false);
                    setActiveMatchId(null);
                  }}
                />
              )}
            </main>

            {!(activeTab === 'chats' && activeMatchId) && (
              <BottomNav
                locale={locale}
                activeTab={activeTab}
                onChangeTab={(tab) => {
                  setActiveTab(tab);
                  if (tab !== 'chats') setActiveMatchId(null);
                }}
                activityBadge={likedMeCount}
                unreadChatsCount={unreadChatsCount}
                unreadAlertsCount={unreadAlertsCount}
              />
            )}
          </div>
        )}

        <MatchCelebrationModal
          locale={locale}
          currentUser={currentUser}
          partner={celebratedMatchPartner}
          onStartChat={handleOpenChatWithPartner}
          onClose={() => setCelebratedMatchPartner(null)}
        />
      </PhoneFrame>

      <ExportBlueprintModal
        locale={locale}
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />
    </>
  );
}
