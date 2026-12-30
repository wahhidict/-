import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Send,
  MoreVertical,
  Ban,
  Flag,
  Lock,
  X,
  MessageCircle,
  BadgeCheck,
  Volume2,
  VolumeX,
  Check,
  CheckCheck,
} from 'lucide-react';
import { ICEBREAKER_TEMPLATES, REPORT_REASONS } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import { ChatMatch, ChatMessage, Locale, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';

interface ChatsTabProps {
  locale: Locale;
  currentUser: UserProfile;
  profiles: UserProfile[];
  matches: ChatMatch[];
  messagesByMatch: Record<string, ChatMessage[]>;
  activeMatchId: string | null;
  soundEnabled: boolean;
  readReceiptsEnabled: boolean;
  onToggleSound: () => void;
  onSelectMatch: (matchId: string | null) => void;
  onSendMessage: (matchId: string, text: string) => void;
  onBlockPartner: (matchId: string, partnerId: string) => void;
  onReportPartner: (
    matchId: string,
    partner: UserProfile,
    reason: string,
    snippet: string
  ) => void;
}

export function ChatsTab({
  locale,
  currentUser,
  profiles,
  matches,
  messagesByMatch,
  activeMatchId,
  soundEnabled,
  readReceiptsEnabled,
  onToggleSound,
  onSelectMatch,
  onSendMessage,
  onBlockPartner,
  onReportPartner,
}: ChatsTabProps) {
  const t = getCopy(locale);
  const [composerText, setComposerText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false);
  const [selectedReasonId, setSelectedReasonId] = useState(REPORT_REASONS[0].id);
  const [showIcebreakers, setShowIcebreakers] = useState(true);
  const [showNewMsgPill, setShowNewMsgPill] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const prevMsgCountRef = useRef(0);
  const lastSendTimeRef = useRef(0);

  const profileById = useMemo(() => {
    const map = new Map<string, UserProfile>();
    profiles.forEach((p) => map.set(p.id, p));
    return map;
  }, [profiles]);

  const activeMatches = useMemo(() => matches.filter((m) => !m.isBlocked), [matches]);
  const currentMatch = activeMatchId
    ? matches.find((m) => m.id === activeMatchId && !m.isBlocked) ?? null
    : null;
  const currentPartner = currentMatch ? profileById.get(currentMatch.partnerId) ?? null : null;
  const threadMessages = currentMatch ? messagesByMatch[currentMatch.id] ?? [] : [];

  const nameOf = (p: UserProfile) => (locale === 'ar' ? p.fullNameAr : p.fullNameEn);
  const cityOf = (p: UserProfile) => (locale === 'ar' ? p.cityAr : p.cityEn);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setShowNewMsgPill(false);
    isNearBottomRef.current = true;
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 84;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) setShowNewMsgPill(false);
  };

  // Smart Auto-Scroll: jump on match open; otherwise scroll ONLY if user is near bottom
  useEffect(() => {
    if (!activeMatchId) return;
    prevMsgCountRef.current = threadMessages.length;
    setTimeout(() => scrollToBottom('auto'), 40);
  }, [activeMatchId]);

  useEffect(() => {
    if (!activeMatchId) return;
    if (threadMessages.length > prevMsgCountRef.current) {
      const latest = threadMessages[threadMessages.length - 1];
      if (latest?.senderId === currentUser.id || isNearBottomRef.current) {
        scrollToBottom('smooth');
      } else {
        setShowNewMsgPill(true);
      }
    }
    prevMsgCountRef.current = threadMessages.length;
  }, [threadMessages.length, activeMatchId, currentUser.id]);

  const handleSend = (textOverride?: string) => {
    if (!currentMatch) return;
    const now = Date.now();
    // Prevent accidental rapid duplicate sends (<250ms)
    if (now - lastSendTimeRef.current < 250) return;
    const text = (textOverride ?? composerText).trim();
    if (!text) return;
    lastSendTimeRef.current = now;
    onSendMessage(currentMatch.id, text);
    setComposerText('');
    if (textOverride) setShowIcebreakers(false);
  };

  const handleSubmitReport = () => {
    if (!currentMatch || !currentPartner) return;
    const reasonObj = REPORT_REASONS.find((r) => r.id === selectedReasonId) ?? REPORT_REASONS[0];
    const lastPartnerMessage = [...threadMessages]
      .reverse()
      .find((m) => m.senderId === currentPartner.id);
    const snippet = lastPartnerMessage
      ? `«${lastPartnerMessage.text}»`
      : locale === 'ar'
      ? 'إبلاغ من داخل المحادثة.'
      : 'Reported from inside chat.';
    onReportPartner(currentMatch.id, currentPartner, reasonObj[locale], snippet);
    setReportOpen(false);
    setMenuOpen(false);
  };

  if (currentMatch && currentPartner) {
    const BackIcon = locale === 'ar' ? ArrowRight : ArrowLeft;
    return (
      <div className="flex-1 flex flex-col min-h-0 chat-canvas-pattern relative">
        <header className="shrink-0 bg-white/92 dark:bg-[#15221C]/92 backdrop-blur-2xl border-b border-black/[0.06] dark:border-white/[0.08] px-3 py-2.5 flex items-center justify-between gap-2 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSelectMatch(null);
              }}
              aria-label={t.back}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#111C17] dark:text-[#EEF3F0] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] shrink-0 cursor-pointer"
            >
              <BackIcon className="w-5 h-5" />
            </button>
            <AvatarView
              initials={currentPartner.displayInitials}
              name={nameOf(currentPartner)}
              avatarUrl={currentPartner.avatarUrl}
              tone={currentPartner.avatarTone}
              blurred={currentPartner.photoBlurred}
              size="xs"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h2 className="text-[14px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] truncate">
                  {nameOf(currentPartner)}
                </h2>
                <BadgeCheck className="w-3.5 h-3.5 text-[#E2C68A] shrink-0" fill="#0F5132" />
              </div>
              <p className="text-[11px] text-[#0F5132] dark:text-[#8EE0B5] font-medium truncate">
                {cityOf(currentPartner)}
              </p>
            </div>
          </div>

          <div className="relative shrink-0 flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? t.soundOn : t.soundOff}
              title={soundEnabled ? t.soundOn : t.soundOff}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#4D5E55] dark:text-[#B9C8BF] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#9A2E2E]" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Options"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#4D5E55] dark:text-[#B9C8BF] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close"
                  className="fixed inset-0 z-20 cursor-default"
                  onClick={() => setMenuOpen(false)}
                />
                <div
                  className={`absolute ${
                    locale === 'ar' ? 'left-0' : 'right-0'
                  } top-11 w-48 bg-white dark:bg-[#1C2D25] rounded-2xl shadow-xl ring-1 ring-black/[0.06] dark:ring-white/10 py-1.5 z-30 animate-pop-in`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setReportOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-bold text-[#9B7936] dark:text-[#E2C68A] hover:bg-[#FBF6EA] dark:hover:bg-white/[0.04] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                    <span>{t.report}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setBlockConfirmOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-bold text-[#9A2E2E] dark:text-[#F5A3A3] hover:bg-[#FDF2F2] dark:hover:bg-white/[0.04] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Ban className="w-4 h-4" />
                    <span>{t.block}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Messages Stream with Smart Scroll Tracking */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto phone-scroll px-3.5 py-4 space-y-2.5 relative"
        >
          {threadMessages.map((msg) => {
            if (msg.isSystem) {
              return (
                <div
                  key={msg.id}
                  className="mx-auto max-w-[90%] flex items-start gap-2 bg-white/85 dark:bg-[#15221C]/90 text-[#4D5E55] dark:text-[#B9C8BF] text-[11px] leading-5 rounded-2xl px-3.5 py-2.5 shadow-xs my-1"
                >
                  <Lock className="w-3.5 h-3.5 text-[#0F5132] dark:text-[#E2C68A] shrink-0 mt-0.5" />
                  <span>{msg.text}</span>
                </div>
              );
            }

            const isMine = msg.senderId === currentUser.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-start' : 'items-end'} animate-fade-in`}
              >
                <div
                  className={`max-w-[82%] px-4 py-2.5 text-[13.5px] leading-6 ${
                    isMine
                      ? 'bg-[#0F5132] text-white rounded-[22px] rounded-tr-md shadow-[0_6px_16px_-8px_rgba(15,81,50,0.45)]'
                      : 'bg-white dark:bg-[#15221C] text-[#111C17] dark:text-[#EEF3F0] rounded-[22px] rounded-tl-md shadow-[0_4px_14px_-6px_rgba(0,0,0,0.08)]'
                  }`}
                >
                  {msg.text}
                </div>
                <div className="flex items-center gap-1 mt-1 px-1.5 text-[10px] text-[#7A8A82] tabular-nums">
                  <span>{msg.timestamp}</span>
                  {isMine && readReceiptsEnabled && (
                    msg.isRead ? (
                      <CheckCheck className="w-3.5 h-3.5 text-[#0F5132] dark:text-[#8EE0B5]" />
                    ) : (
                      <Check className="w-3 h-3" />
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Smart Scroll New Message Pill (when user is reading older messages) */}
        {showNewMsgPill && (
          <div className="pointer-events-none absolute bottom-28 inset-x-0 flex justify-center z-20 animate-pop-in">
            <button
              type="button"
              onClick={() => scrollToBottom('smooth')}
              className="pointer-events-auto px-3.5 py-2 rounded-full bg-[#C6A15B] text-[#082416] text-xs font-extrabold shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>{t.newMessagePill}</span>
            </button>
          </div>
        )}

        {/* Icebreakers */}
        {showIcebreakers && (
          <div className="shrink-0 px-3 pb-1.5">
            <div className="flex items-center justify-between px-1 mb-1">
              <span className="text-[10.5px] font-bold text-[#5C6D64] dark:text-[#96ABA0]">
                {t.icebreakersLabel}
              </span>
              <button
                type="button"
                onClick={() => setShowIcebreakers(false)}
                className="text-[10.5px] text-[#7A8A82] hover:text-[#111C17] dark:hover:text-white cursor-pointer"
              >
                {t.hide}
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {ICEBREAKER_TEMPLATES[locale].map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(tpl)}
                  className="shrink-0 max-w-[235px] text-start px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#15221C] hover:bg-[#EAF2ED] dark:hover:bg-[#1E3329] text-[#0F5132] dark:text-[#E2C68A] text-[11px] font-medium leading-snug line-clamp-2 shadow-xs ring-1 ring-[#0F5132]/10 dark:ring-white/10 cursor-pointer"
                >
                  {tpl}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Capsule Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="shrink-0 px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:pb-6 pt-1.5"
        >
          <div className="bg-white dark:bg-[#15221C] rounded-full p-1.5 px-4 flex items-center gap-2 shadow-[0_10px_28px_-10px_rgba(10,38,25,0.2)] ring-1 ring-black/[0.04] dark:ring-white/10">
            <input
              type="text"
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder={t.composerPlaceholder}
              className="flex-1 bg-transparent text-sm text-[#111C17] dark:text-[#EEF3F0] placeholder:text-[#7A8A82] border-0 focus:outline-none py-2"
            />
            <button
              type="submit"
              disabled={!composerText.trim()}
              aria-label="Send"
              className="w-10 h-10 rounded-full bg-[#0F5132] dark:bg-[#C6A15B] disabled:bg-[#CFD6D2] dark:disabled:bg-[#2A3B32] text-white dark:text-[#082416] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className={`w-4 h-4 ${locale === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </form>

        {/* Report Bottom Sheet */}
        {reportOpen && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[3px] animate-fade-in">
            <button type="button" aria-label={t.cancel} className="flex-1 w-full cursor-pointer" onClick={() => setReportOpen(false)} />
            <div className="bg-white dark:bg-[#15221C] rounded-t-[32px] px-5 pt-3 pb-7 space-y-4 animate-sheet-up shadow-2xl">
              <div className="w-10 h-1 bg-[#D8DFDB] dark:bg-[#31443A] rounded-full mx-auto" />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#111C17] dark:text-[#EEF3F0]">{t.reportTitle}</h3>
                <button type="button" onClick={() => setReportOpen(false)} className="w-8 h-8 rounded-full bg-[#F3F5F3] dark:bg-[#1C2D25] flex items-center justify-center text-[#5C6D64] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs leading-6 text-[#6C7C74] dark:text-[#96ABA0]">{t.reportDesc}</p>
              <div className="space-y-2">
                {REPORT_REASONS.map((reason) => (
                  <button
                    key={reason.id}
                    type="button"
                    onClick={() => setSelectedReasonId(reason.id)}
                    className={`w-full text-start px-4 py-3 rounded-2xl text-xs font-bold cursor-pointer ${
                      selectedReasonId === reason.id
                        ? 'bg-[#FDF1F1] dark:bg-[#3A1B1B] text-[#9A2E2E] dark:text-[#F5B4B4] ring-1 ring-[#9A2E2E]/30'
                        : 'bg-[#F5F6F3] dark:bg-[#1C2D25] text-[#3D4D45] dark:text-[#B9C8BF]'
                    }`}
                  >
                    {reason[locale]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSubmitReport}
                className="w-full min-h-[48px] rounded-2xl bg-[#9A2E2E] text-white text-xs font-extrabold cursor-pointer"
              >
                {t.sendReport}
              </button>
            </div>
          </div>
        )}

        {/* Block Confirmation Dialog */}
        {blockConfirmOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-5 bg-black/55 backdrop-blur-[3px] animate-fade-in">
            <div className="bg-white dark:bg-[#15221C] rounded-[28px] p-5 w-full space-y-4 shadow-2xl animate-pop-in">
              <h3 className="text-base font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
                {t.confirmBlockTitle}
              </h3>
              <p className="text-xs leading-6 text-[#6C7C74] dark:text-[#96ABA0]">
                {t.confirmBlockDesc}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBlockConfirmOpen(false)}
                  className="min-h-[44px] rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-[#3D4D45] dark:text-[#B9C8BF] text-xs font-bold cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onBlockPartner(currentMatch.id, currentPartner.id);
                    setBlockConfirmOpen(false);
                    onSelectMatch(null);
                  }}
                  className="min-h-[44px] rounded-2xl bg-[#9A2E2E] text-white text-xs font-bold cursor-pointer"
                >
                  {t.confirmBlockBtn}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Inbox View
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F3] dark:bg-[#0E1713]">
      <header className="shrink-0 bg-[#F5F6F3]/92 dark:bg-[#0E1713]/92 backdrop-blur-xl px-4 pt-3 pb-2 z-20 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] leading-tight">
            {t.chatsTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? t.soundOn : t.soundOff}
          className="w-9 h-9 rounded-full bg-white dark:bg-[#15221C] ring-1 ring-black/[0.04] dark:ring-white/10 text-[#4D5E55] dark:text-[#B9C8BF] flex items-center justify-center cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#9A2E2E]" />}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll pb-28">
        {activeMatches.length === 0 ? (
          <div className="mx-4 mt-4 card-elevated rounded-[30px] p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#EAF2ED] dark:bg-[#1C2D25] text-[#0F5132] dark:text-[#E2C68A] mx-auto flex items-center justify-center">
              <MessageCircle className="w-6 h-6" />
            </div>
            <p className="text-base font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
              {t.noChatsTitle}
            </p>
            <p className="text-xs text-[#6C7C74] dark:text-[#8FA499] leading-6">
              {t.noChatsDesc}
            </p>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <section className="space-y-2">
              <h2 className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499] px-4">
                {t.activeMatches}
              </h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar px-4">
                {activeMatches.map((match) => {
                  const partner = profileById.get(match.partnerId);
                  if (!partner) return null;
                  return (
                    <button
                      key={`story-${match.id}`}
                      type="button"
                      onClick={() => onSelectMatch(match.id)}
                      className="flex flex-col items-center gap-1.5 shrink-0 w-[66px] cursor-pointer"
                    >
                      <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#C6A15B] via-[#0F5132] to-[#C6A15B]">
                        <AvatarView
                          initials={partner.displayInitials}
                          name={nameOf(partner)}
                          avatarUrl={partner.avatarUrl}
                          tone={partner.avatarTone}
                          blurred={partner.photoBlurred}
                          size="md"
                          className="ring-2 ring-[#F5F6F3] dark:ring-[#0E1713]"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#111C17] dark:text-[#EEF3F0] truncate w-full text-center">
                        {nameOf(partner).split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="px-4 space-y-2">
              <h2 className="text-[11px] font-bold text-[#6C7C74] dark:text-[#8FA499] px-0.5">
                {t.recentMessages}
              </h2>
              <div className="card-elevated rounded-[28px] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {activeMatches.map((match) => {
                  const partner = profileById.get(match.partnerId);
                  if (!partner) return null;
                  return (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => onSelectMatch(match.id)}
                      className="w-full text-start p-4 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] flex items-center gap-3.5 transition-colors cursor-pointer"
                    >
                      <AvatarView
                        initials={partner.displayInitials}
                        name={nameOf(partner)}
                        avatarUrl={partner.avatarUrl}
                        tone={partner.avatarTone}
                        blurred={partner.photoBlurred}
                        size="md"
                        showBlurIndicator
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 min-w-0">
                            <h3 className="text-[14.5px] font-extrabold text-[#111C17] dark:text-[#EEF3F0] truncate">
                              {nameOf(partner)}
                            </h3>
                            <BadgeCheck className="w-3.5 h-3.5 text-[#E2C68A] shrink-0" fill="#0F5132" />
                          </div>
                          <span className="text-[11px] text-[#7A8A82] tabular-nums shrink-0">
                            {match.lastMessageAt}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-xs truncate ${
                              match.unreadCount > 0
                                ? 'text-[#111C17] dark:text-white font-bold'
                                : 'text-[#6C7C74] dark:text-[#8FA499]'
                            }`}
                          >
                            {match.lastMessagePreview}
                          </p>
                          {match.unreadCount > 0 && (
                            <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] text-[10px] font-extrabold flex items-center justify-center tabular-nums shrink-0">
                              {match.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
