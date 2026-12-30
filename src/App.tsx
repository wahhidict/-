import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CURRENT_DEMO_USERS,
  INITIAL_MATCHES,
  INITIAL_MESSAGES,
  INITIAL_PROFILES,
  INITIAL_REQUESTS,
  INITIAL_REPORTS,
  POLITE_AUTO_REPLIES,
} from './data/mockData';
import {
  ChatMatch,
  ChatMessage,
  ConnectionRequest,
  FilterCriteria,
  Gender,
  MainTab,
  ModerationReport,
  ToastNotice,
  UserProfile,
  UserRole,
} from './types/models';
import { PhoneFrame } from './components/PhoneFrame';
import { OnboardingScreen } from './components/OnboardingScreen';
import { BottomNav } from './components/BottomNav';
import { DiscoverTab } from './components/DiscoverTab';
import { RequestsTab } from './components/RequestsTab';
import { ChatsTab } from './components/ChatsTab';
import { ProfileTab } from './components/ProfileTab';
import { AdminDashboard } from './components/AdminDashboard';
import { ExportBlueprintModal } from './components/ExportBlueprintModal';
import { Toast } from './components/Toast';

const DEFAULT_FILTERS: FilterCriteria = {
  minAge: 20,
  maxAge: 50,
  city: 'الكل',
  maritalStatus: 'all',
  education: 'all',
};

function formatNowArabicTime(): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return 'الآن';
  }
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('user');
  const [activeTab, setActiveTab] = useState<MainTab>('discover');
  const [demoGender, setDemoGender] = useState<Gender>('male');

  const [currentUsersMap, setCurrentUsersMap] = useState<Record<Gender, UserProfile>>(
    CURRENT_DEMO_USERS
  );
  const [profiles, setProfiles] = useState<UserProfile[]>(INITIAL_PROFILES);
  const [requests, setRequests] = useState<ConnectionRequest[]>(INITIAL_REQUESTS);
  const [matches, setMatches] = useState<ChatMatch[]>(INITIAL_MATCHES);
  const [messagesByMatch, setMessagesByMatch] =
    useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [reports, setReports] = useState<ModerationReport[]>(INITIAL_REPORTS);
  const [blockedPartnerIds, setBlockedPartnerIds] = useState<string[]>([]);

  const [filters, setFilters] = useState<FilterCriteria>(DEFAULT_FILTERS);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const replyTimersRef = useRef<number[]>([]);

  const currentUser = currentUsersMap[demoGender];

  const showToast = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'emerald') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: String(Date.now()), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      replyTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Build perspective-specific sample requests/matches cleanly when toggling Male/Female demo mode
  const handleSelectDemoGender = useCallback(
    (nextGender: Gender) => {
      if (nextGender === demoGender) return;
      setDemoGender(nextGender);
      setActiveMatchId(null);
      setFilters(DEFAULT_FILTERS);

      if (nextGender === 'female') {
        const hasFemaleSeed = requests.some((r) => r.receiverId === 'user-current-f');
        if (!hasFemaleSeed) {
          setRequests((prev) => [
            {
              id: 'req-f-in-1',
              senderId: 'p-m-1',
              receiverId: 'user-current-f',
              introMessage:
                'السلام عليكم ورحمة الله، اطلعت على ملفكم الكريم وأتمنى التعارف المبدئي الجاد بإشراف المنصة.',
              status: 'pending',
              createdAt: 'منذ ساعة',
            },
            ...prev,
          ]);
        }
      }
      showToast(
        nextGender === 'male'
          ? 'تم التبديل لمعاينة حساب باحث (أحمد العتيبي)'
          : 'تم التبديل لمعاينة حساب باحثة (سارة السبيعي)',
        'neutral'
      );
    },
    [demoGender, requests, showToast]
  );

  const handleLogin = (targetRole: UserRole) => {
    setRole(targetRole);
    setIsAuthenticated(true);
    setActiveMatchId(null);
    if (targetRole === 'user' && demoGender === 'female') {
      const hasFemaleSeed = requests.some((r) => r.receiverId === 'user-current-f');
      if (!hasFemaleSeed) {
        setRequests((prev) => [
          {
            id: 'req-f-in-1',
            senderId: 'p-m-1',
            receiverId: 'user-current-f',
            introMessage:
              'السلام عليكم ورحمة الله، اطلعت على ملفكم الكريم وأتمنى التعارف المبدئي الجاد بإشراف المنصة.',
            status: 'pending',
            createdAt: 'منذ ساعة',
          },
          ...prev,
        ]);
      }
    }
    if (targetRole === 'admin') {
      showToast('تم تسجيل الدخول إلى لوحة تحكم الإدارة والجمعية', 'gold');
    } else {
      showToast(`أهلاً بك يا ${currentUser.fullName.split(' ')[0]} في منصة ميثاق`, 'emerald');
    }
  };

  const handleQuickSwitchRole = (targetRole: UserRole) => {
    setIsAuthenticated(true);
    setRole(targetRole);
    setActiveMatchId(null);
    showToast(
      targetRole === 'admin'
        ? 'تم التبديل إلى لوحة تحكم الإدارة'
        : 'تم العودة إلى واجهة المستخدم',
      targetRole === 'admin' ? 'gold' : 'emerald'
    );
  };

  const handleResetDemo = () => {
    replyTimersRef.current.forEach((t) => window.clearTimeout(t));
    replyTimersRef.current = [];
    setCurrentUsersMap(CURRENT_DEMO_USERS);
    setProfiles(INITIAL_PROFILES);
    setRequests(INITIAL_REQUESTS);
    setMatches(INITIAL_MATCHES);
    setMessagesByMatch(INITIAL_MESSAGES);
    setReports(INITIAL_REPORTS);
    setBlockedPartnerIds([]);
    setFilters(DEFAULT_FILTERS);
    setActiveMatchId(null);
    setActiveTab('discover');
    setDemoGender('male');
    showToast('تمت إعادة ضبط جميع البيانات التجريبية', 'neutral');
  };

  const matchedPartnerIds = useMemo(() => {
    const set = new Set<string>();
    matches.forEach((m) => {
      if (!m.isBlocked) set.add(m.partnerId);
    });
    return set;
  }, [matches]);

  const blockedSet = useMemo(() => new Set(blockedPartnerIds), [blockedPartnerIds]);

  // Visible matches belonging to current user perspective
  const userMatches = useMemo(
    () =>
      matches.filter(
        (m) =>
          !m.isBlocked &&
          m.userIds.includes(currentUser.id) &&
          !blockedSet.has(m.partnerId)
      ),
    [matches, currentUser.id, blockedSet]
  );

  const incomingPendingCount = useMemo(
    () =>
      requests.filter(
        (r) => r.receiverId === currentUser.id && r.status === 'pending'
      ).length,
    [requests, currentUser.id]
  );

  const unreadChatsCount = useMemo(
    () => userMatches.reduce((sum, m) => sum + m.unreadCount, 0),
    [userMatches]
  );

  const handleToggleBlur = (profileId: string) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId ? { ...p, photoBlurred: !p.photoBlurred } : p
      )
    );
  };

  const handleSendRequest = (receiverId: string, introMessage: string) => {
    const receiver = profiles.find((p) => p.id === receiverId);
    const newReq: ConnectionRequest = {
      id: `req-${Date.now()}`,
      senderId: currentUser.id,
      receiverId,
      introMessage,
      status: 'pending',
      createdAt: 'الآن',
    };
    setRequests((prev) => [newReq, ...prev]);
    showToast(
      `تم إرسال طلب التواصل إلى ${receiver?.fullName ?? 'المستخدم'} بنجاح`,
      'emerald'
    );
  };

  const handleAcceptRequest = (requestId: string) => {
    const targetReq = requests.find((r) => r.id === requestId);
    if (!targetReq) return;

    const partnerId = targetReq.senderId;
    const partner = profiles.find((p) => p.id === partnerId);

    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'accepted' } : r))
    );

    const existingMatch = matches.find(
      (m) =>
        m.userIds.includes(currentUser.id) && m.userIds.includes(partnerId) && !m.isBlocked
    );

    if (existingMatch) {
      setActiveMatchId(existingMatch.id);
      setActiveTab('chats');
      return;
    }

    const matchId = `match-${Date.now()}`;
    const newMatch: ChatMatch = {
      id: matchId,
      userIds: [currentUser.id, partnerId],
      partnerId,
      matchedAt: 'الآن',
      lastMessagePreview: targetReq.introMessage,
      lastMessageAt: formatNowArabicTime(),
      unreadCount: 0,
    };

    const initialThread: ChatMessage[] = [
      {
        id: `sys-${Date.now()}`,
        matchId,
        senderId: 'system',
        text: 'تم قبول طلب التواصل وفتح المحادثة الآمنة. نرجو الالتزام بالجدية والاحترام المتبادل.',
        timestamp: formatNowArabicTime(),
        isSystem: true,
      },
      {
        id: `intro-${Date.now()}`,
        matchId,
        senderId: partnerId,
        text: targetReq.introMessage,
        timestamp: formatNowArabicTime(),
      },
    ];

    setMatches((prev) => [newMatch, ...prev]);
    setMessagesByMatch((prev) => ({ ...prev, [matchId]: initialThread }));
    setActiveMatchId(matchId);
    setActiveTab('chats');
    showToast(
      `تم قبول الطلب وفتح المحادثة مع ${partner?.fullName ?? 'المستخدم'}`,
      'emerald'
    );
  };

  const handleRejectRequest = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    );
    showToast('تم الاعتذار عن الطلب بهدوء', 'neutral');
  };

  const handleCancelRequest = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'cancelled' } : r))
    );
    showToast('تم إلغاء الطلب المرسل', 'neutral');
  };

  const handleOpenChatWithPartner = (partnerId: string) => {
    const match = matches.find(
      (m) => m.partnerId === partnerId && m.userIds.includes(currentUser.id) && !m.isBlocked
    );
    if (match) {
      setActiveMatchId(match.id);
      setMatches((prev) =>
        prev.map((m) => (m.id === match.id ? { ...m, unreadCount: 0 } : m))
      );
      setActiveTab('chats');
    }
  };

  const handleSelectMatch = (matchId: string | null) => {
    setActiveMatchId(matchId);
    if (matchId) {
      setMatches((prev) =>
        prev.map((m) => (m.id === matchId ? { ...m, unreadCount: 0 } : m))
      );
    }
  };

  const handleSendMessage = (matchId: string, text: string) => {
    const timeLabel = formatNowArabicTime();
    const myMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      matchId,
      senderId: currentUser.id,
      text,
      timestamp: timeLabel,
    };

    const match = matches.find((m) => m.id === matchId);
    setMessagesByMatch((prev) => ({
      ...prev,
      [matchId]: [...(prev[matchId] ?? []), myMessage],
    }));

    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              lastMessagePreview: text,
              lastMessageAt: timeLabel,
              unreadCount: 0,
            }
          : m
      )
    );

    // Gentle simulated response for realistic live demo recording
    if (match) {
      const replyIndex =
        ((messagesByMatch[matchId]?.length ?? 0) % POLITE_AUTO_REPLIES.length);
      const timer = window.setTimeout(() => {
        const replyText = POLITE_AUTO_REPLIES[replyIndex];
        const replyTime = formatNowArabicTime();
        setMessagesByMatch((prev) => {
          const existing = prev[matchId] ?? [];
          if (existing.some((m) => m.text === replyText)) return prev;
          return {
            ...prev,
            [matchId]: [
              ...existing,
              {
                id: `reply-${Date.now()}`,
                matchId,
                senderId: match.partnerId,
                text: replyText,
                timestamp: replyTime,
              },
            ],
          };
        });
        setMatches((prev) =>
          prev.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  lastMessagePreview: replyText,
                  lastMessageAt: replyTime,
                }
              : m
          )
        );
      }, 1100);
      replyTimersRef.current.push(timer);
    }
  };

  const handleBlockPartner = (matchId: string, partnerId: string) => {
    setBlockedPartnerIds((prev) =>
      prev.includes(partnerId) ? prev : [...prev, partnerId]
    );
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, isBlocked: true } : m))
    );
    showToast('تم حظر المستخدم وإغلاق المحادثة فوراً', 'danger');
  };

  const handleReportPartner = (
    _matchId: string,
    partner: UserProfile,
    reason: string,
    snippet: string
  ) => {
    const newReport: ModerationReport = {
      id: `rep-${Date.now()}`,
      reporterId: currentUser.id,
      reporterName: currentUser.fullName,
      reportedUserId: partner.id,
      reportedUserName: partner.fullName,
      reportedUserCity: partner.city,
      reportedUserProfession: partner.profession,
      reason,
      messageSnippet: snippet,
      createdAt: 'الآن',
      status: 'open',
    };
    setReports((prev) => [newReport, ...prev]);
    showToast('تم إرسال البلاغ بسرية إلى لوحة تحكم الإدارة', 'gold');
  };

  const handleUpdateCurrentProfile = (next: UserProfile) => {
    setCurrentUsersMap((prev) => ({
      ...prev,
      [next.gender]: next,
    }));
    showToast('تم حفظ تحديثات ملفك الشخصي بنجاح', 'emerald');
  };

  // Admin Handlers
  const handleApproveUser = (userId: string) => {
    const target = profiles.find((p) => p.id === userId);
    setProfiles((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, accountStatus: 'verified' } : p))
    );
    showToast(
      `تم توثيق وتفعيل حساب ${target?.fullName ?? ''} وإضافته للاستكشاف`,
      'emerald'
    );
  };

  const handleRejectUser = (userId: string) => {
    const target = profiles.find((p) => p.id === userId);
    setProfiles((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, accountStatus: 'rejected' } : p))
    );
    showToast(`تم رفض طلب انضمام ${target?.fullName ?? ''}`, 'neutral');
  };

  const handleBanUser = (reportId: string, userId: string) => {
    const target = profiles.find((p) => p.id === userId);
    setProfiles((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, accountStatus: 'banned' } : p))
    );
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'banned' } : r))
    );
    setMatches((prev) =>
      prev.map((m) => (m.partnerId === userId ? { ...m, isBlocked: true } : m))
    );
    showToast(`تم حظر حساب ${target?.fullName ?? ''} نهائياً من المنصة`, 'danger');
  };

  const handleDismissReport = (reportId: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'dismissed' } : r))
    );
    showToast('تم إغلاق البلاغ بعد المراجعة', 'neutral');
  };

  const isDarkStatus = !isAuthenticated;

  return (
    <>
      <PhoneFrame
        isAuthenticated={isAuthenticated}
        role={role}
        isDarkStatus={isDarkStatus}
        onQuickSwitchRole={handleQuickSwitchRole}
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
            selectedGender={demoGender}
            onSelectGender={setDemoGender}
            onLogin={handleLogin}
          />
        ) : role === 'admin' ? (
          <AdminDashboard
            profiles={profiles}
            activeMatchesCount={matches.filter((m) => !m.isBlocked).length}
            reports={reports}
            onApproveUser={handleApproveUser}
            onRejectUser={handleRejectUser}
            onBanUser={handleBanUser}
            onDismissReport={handleDismissReport}
            onSwitchToUser={() => handleQuickSwitchRole('user')}
            onOpenExportModal={() => setExportModalOpen(true)}
          />
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {activeTab === 'discover' && (
                <DiscoverTab
                  currentUser={currentUser}
                  profiles={profiles}
                  requests={requests}
                  matchedPartnerIds={matchedPartnerIds}
                  blockedPartnerIds={blockedSet}
                  filters={filters}
                  onChangeFilters={setFilters}
                  onToggleBlur={handleToggleBlur}
                  onSendRequest={handleSendRequest}
                  onOpenChatWithPartner={handleOpenChatWithPartner}
                  onSwitchToAdmin={() => handleQuickSwitchRole('admin')}
                />
              )}

              {activeTab === 'requests' && (
                <RequestsTab
                  currentUser={currentUser}
                  profiles={profiles}
                  requests={requests}
                  onAcceptRequest={handleAcceptRequest}
                  onRejectRequest={handleRejectRequest}
                  onCancelRequest={handleCancelRequest}
                  onOpenChatWithPartner={handleOpenChatWithPartner}
                />
              )}

              {activeTab === 'chats' && (
                <ChatsTab
                  currentUser={currentUser}
                  profiles={profiles}
                  matches={userMatches}
                  messagesByMatch={messagesByMatch}
                  activeMatchId={activeMatchId}
                  onSelectMatch={handleSelectMatch}
                  onSendMessage={handleSendMessage}
                  onBlockPartner={handleBlockPartner}
                  onReportPartner={handleReportPartner}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileTab
                  currentUser={currentUser}
                  onUpdateProfile={handleUpdateCurrentProfile}
                  onOpenExportModal={() => setExportModalOpen(true)}
                  onSwitchToAdmin={() => handleQuickSwitchRole('admin')}
                  onSwitchDemoGender={handleSelectDemoGender}
                  onLogout={() => {
                    setIsAuthenticated(false);
                    setActiveMatchId(null);
                  }}
                />
              )}
            </main>

            {/* Keep Bottom Nav hidden inside active full-screen chat thread for authentic mobile UX */}
            {!(activeTab === 'chats' && activeMatchId) && (
              <BottomNav
                activeTab={activeTab}
                onChangeTab={(tab) => {
                  setActiveTab(tab);
                  if (tab !== 'chats') setActiveMatchId(null);
                }}
                incomingRequestsCount={incomingPendingCount}
                unreadChatsCount={unreadChatsCount}
              />
            )}
          </div>
        )}
      </PhoneFrame>

      {/* Flutter + Supabase Export Blueprint Modal */}
      <ExportBlueprintModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />
    </>
  );
}
