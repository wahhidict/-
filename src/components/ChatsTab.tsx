import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Send,
  MoreVertical,
  Ban,
  Flag,
  Lock,
  X,
  MessageCircle,
  BadgeCheck,
} from 'lucide-react';
import { ICEBREAKER_TEMPLATES, REPORT_REASONS } from '../data/mockData';
import { ChatMatch, ChatMessage, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';

interface ChatsTabProps {
  currentUser: UserProfile;
  profiles: UserProfile[];
  matches: ChatMatch[];
  messagesByMatch: Record<string, ChatMessage[]>;
  activeMatchId: string | null;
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
  currentUser,
  profiles,
  matches,
  messagesByMatch,
  activeMatchId,
  onSelectMatch,
  onSendMessage,
  onBlockPartner,
  onReportPartner,
}: ChatsTabProps) {
  const [composerText, setComposerText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [showIcebreakers, setShowIcebreakers] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length, activeMatchId]);

  const handleSend = (textOverride?: string) => {
    if (!currentMatch) return;
    const text = (textOverride ?? composerText).trim();
    if (!text) return;
    onSendMessage(currentMatch.id, text);
    setComposerText('');
    if (textOverride) setShowIcebreakers(false);
  };

  const handleSubmitReport = () => {
    if (!currentMatch || !currentPartner) return;
    const lastPartnerMessage = [...threadMessages]
      .reverse()
      .find((m) => m.senderId === currentPartner.id);
    const snippet = lastPartnerMessage
      ? `«${lastPartnerMessage.text}»`
      : 'تم الإبلاغ من داخل قناة المحادثة.';
    onReportPartner(currentMatch.id, currentPartner, selectedReason, snippet);
    setReportOpen(false);
    setMenuOpen(false);
  };

  const handleConfirmBlock = () => {
    if (!currentMatch || !currentPartner) return;
    onBlockPartner(currentMatch.id, currentPartner.id);
    setBlockConfirmOpen(false);
    setMenuOpen(false);
    onSelectMatch(null);
  };

  // Full-Screen Modern Chat Thread View
  if (currentMatch && currentPartner) {
    return (
      <div className="flex-1 flex flex-col min-h-0 chat-canvas-pattern relative">
        {/* Frosted Floating Header */}
        <header className="shrink-0 bg-white/92 backdrop-blur-2xl border-b border-black/[0.05] px-3 py-2.5 flex items-center justify-between gap-2 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSelectMatch(null);
              }}
              aria-label="العودة"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#111C17] hover:bg-black/[0.04] shrink-0 cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <AvatarView
              initials={currentPartner.displayInitials}
              name={currentPartner.fullName}
              avatarUrl={currentPartner.avatarUrl}
              tone={currentPartner.avatarTone}
              blurred={currentPartner.photoBlurred}
              size="xs"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h2 className="text-[14.5px] font-extrabold text-[#111C17] truncate leading-tight">
                  {currentPartner.fullName}
                </h2>
                <BadgeCheck className="w-3.5 h-3.5 text-[#DFC386] shrink-0" fill="#0F5132" />
              </div>
              <p className="text-[11px] text-[#0F5132] font-medium truncate">
                {currentPartner.city} · {currentPartner.profession}
              </p>
            </div>
          </div>

          <div className="relative shrink-0 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              aria-label="إبلاغ عن إساءة"
              title="إبلاغ عن إساءة"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#9B7936] hover:bg-[#FBF6EA] cursor-pointer"
            >
              <Flag className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="خيارات المحادثة"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#3D4D45] hover:bg-black/[0.04] cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" aria-hidden="true" />
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="إغلاق"
                  className="fixed inset-0 z-20 cursor-default"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute left-0 top-11 w-48 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_14px_38px_-10px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06] py-1.5 z-30 animate-pop-in">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setReportOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-bold text-[#9B7936] hover:bg-[#FBF6EA] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Flag className="w-4 h-4" aria-hidden="true" />
                    <span>إبلاغ عن إساءة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setBlockConfirmOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-bold text-[#9A2E2E] hover:bg-[#FDF2F2] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Ban className="w-4 h-4" aria-hidden="true" />
                    <span>حظر المستخدم</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto phone-scroll px-3.5 py-4 space-y-2.5">
          {threadMessages.map((msg) => {
            if (msg.isSystem) {
              return (
                <div
                  key={msg.id}
                  className="mx-auto max-w-[90%] flex items-start gap-2 bg-white/80 backdrop-blur-md text-[#5A6B62] text-[11px] leading-5 rounded-2xl px-3.5 py-2.5 shadow-xs my-1"
                >
                  <Lock className="w-3.5 h-3.5 text-[#0F5132] shrink-0 mt-0.5" />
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
                      : 'bg-white text-[#111C17] rounded-[22px] rounded-tl-md shadow-[0_4px_14px_-6px_rgba(0,0,0,0.08)]'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#7A8A82] mt-1 px-1.5 tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Respectful Icebreaker Carousel */}
        {showIcebreakers && (
          <div className="shrink-0 px-3 pb-1.5">
            <div className="flex items-center justify-between px-1 mb-1">
              <span className="text-[10.5px] font-bold text-[#5C6D64]">
                بدايات تعارف مقترحة
              </span>
              <button
                type="button"
                onClick={() => setShowIcebreakers(false)}
                className="text-[10.5px] text-[#7A8A82] hover:text-[#111C17] cursor-pointer"
              >
                إخفاء
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {ICEBREAKER_TEMPLATES.map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(tpl)}
                  className="shrink-0 max-w-[240px] text-right px-3.5 py-2 rounded-2xl bg-white/95 hover:bg-[#EAF2ED] text-[#0F5132] text-[11.5px] font-medium leading-snug line-clamp-2 shadow-xs ring-1 ring-[#0F5132]/10 cursor-pointer transition-colors"
                >
                  {tpl}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Modern Floating Capsule Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="shrink-0 px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:pb-6 pt-1.5"
        >
          <div className="bg-white rounded-full p-1.5 pl-1.5 pr-4 flex items-center gap-2 shadow-[0_10px_28px_-10px_rgba(10,38,25,0.2)] ring-1 ring-black/[0.04]">
            <input
              type="text"
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder="اكتب رسالتك..."
              className="flex-1 bg-transparent text-sm text-[#111C17] placeholder:text-[#7A8A82] border-0 focus:outline-none py-2"
            />
            <button
              type="submit"
              disabled={!composerText.trim()}
              aria-label="إرسال الرسالة"
              className="w-10 h-10 rounded-full bg-[#0F5132] hover:bg-[#0A3B24] disabled:bg-[#CFD6D2] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4 rotate-180" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Report Bottom Sheet */}
        {reportOpen && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-[#071D13]/50 backdrop-blur-[3px] animate-fade-in">
            <button
              type="button"
              aria-label="إلغاء"
              className="flex-1 w-full cursor-pointer"
              onClick={() => setReportOpen(false)}
            />
            <div className="bg-white rounded-t-[32px] px-5 pt-3 pb-7 space-y-4 animate-sheet-up shadow-2xl">
              <div className="w-10 h-1 bg-[#D8DFDB] rounded-full mx-auto" />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#111C17]">إبلاغ عن إساءة</h3>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F3F5F3] flex items-center justify-center text-[#5C6D64] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs leading-6 text-[#6C7C74]">
                يُرسل البلاغ بسرية تامة إلى لوحة تحكم الإدارة لمراجعة الرسالة واتخاذ الإجراء المناسب.
              </p>
              <div className="space-y-2">
                {REPORT_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReason(reason)}
                    className={`w-full text-right px-4 py-3 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${
                      selectedReason === reason
                        ? 'bg-[#FDF1F1] text-[#9A2E2E] ring-1 ring-[#9A2E2E]/30'
                        : 'bg-[#F5F6F4] text-[#3D4D45]'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSubmitReport}
                className="w-full min-h-[48px] rounded-2xl bg-[#9A2E2E] text-white text-xs font-extrabold cursor-pointer"
              >
                إرسال البلاغ للإدارة
              </button>
            </div>
          </div>
        )}

        {/* Block Confirmation Dialog */}
        {blockConfirmOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-5 bg-[#071D13]/50 backdrop-blur-[3px] animate-fade-in">
            <div className="bg-white rounded-[28px] p-5 w-full space-y-4 shadow-2xl animate-pop-in">
              <h3 className="text-base font-extrabold text-[#111C17]">
                حظر {currentPartner.fullName}؟
              </h3>
              <p className="text-xs leading-6 text-[#6C7C74]">
                ستُغلق المحادثة فوراً ولن يظهر أحدكما للآخر مجدداً دون إشعار الطرف الآخر.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBlockConfirmOpen(false)}
                  className="min-h-[44px] rounded-2xl bg-[#F3F5F3] text-[#3D4D45] text-xs font-bold cursor-pointer"
                >
                  تراجع
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBlock}
                  className="min-h-[44px] rounded-2xl bg-[#9A2E2E] text-white text-xs font-bold cursor-pointer"
                >
                  تأكيد الحظر
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Matches & Messages Inbox
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F4]">
      <header className="shrink-0 bg-[#F5F6F4]/92 backdrop-blur-xl px-4 pt-3 pb-2 z-20">
        <h1 className="text-[24px] font-extrabold text-[#111C17] leading-tight tracking-tight">
          المحادثات
        </h1>
        <p className="text-xs text-[#6C7C74] mt-0.5">
          تواصل آمن مع التوافقات المقبولة فقط
        </p>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll pb-28">
        {activeMatches.length === 0 ? (
          <div className="mx-4 mt-4 card-elevated rounded-[30px] p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#EAF2ED] text-[#0F5132] mx-auto flex items-center justify-center">
              <MessageCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-base font-extrabold text-[#111C17]">لا توجد محادثات بعد</p>
            <p className="text-xs text-[#6C7C74] leading-6 max-w-[230px] mx-auto">
              عند قبول طلب تواصل من تبويب الطلبات، ستُفتح هنا قناة محادثة خاصة فوراً.
            </p>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {/* Horizontal Active Matches Row (Muzz / iMessage feel) */}
            <section className="space-y-2">
              <h2 className="text-[11px] font-bold text-[#6C7C74] px-4">
                التوافقات النشطة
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
                      className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] cursor-pointer group"
                    >
                      <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#C5A059] via-[#0F5132] to-[#C5A059] group-hover:scale-105 transition-transform">
                        <AvatarView
                          initials={partner.displayInitials}
                          name={partner.fullName}
                          avatarUrl={partner.avatarUrl}
                          tone={partner.avatarTone}
                          blurred={partner.photoBlurred}
                          size="md"
                          className="ring-2 ring-[#F5F6F4]"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#111C17] truncate w-full text-center">
                        {partner.fullName.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Clean Conversation List Card */}
            <section className="px-4 space-y-2">
              <h2 className="text-[11px] font-bold text-[#6C7C74] px-0.5">
                الرسائل الأخيرة
              </h2>
              <div className="bg-white rounded-[28px] overflow-hidden card-elevated divide-y divide-[#F0F2F0]">
                {activeMatches.map((match) => {
                  const partner = profileById.get(match.partnerId);
                  if (!partner) return null;
                  return (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => onSelectMatch(match.id)}
                      className="w-full text-right p-4 hover:bg-[#FAFBF9] flex items-center gap-3.5 transition-colors cursor-pointer"
                    >
                      <AvatarView
                        initials={partner.displayInitials}
                        name={partner.fullName}
                        avatarUrl={partner.avatarUrl}
                        tone={partner.avatarTone}
                        blurred={partner.photoBlurred}
                        size="md"
                        showBlurIndicator
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 min-w-0">
                            <h3 className="text-[14.5px] font-extrabold text-[#111C17] truncate">
                              {partner.fullName}
                            </h3>
                            <BadgeCheck
                              className="w-3.5 h-3.5 text-[#DFC386] shrink-0"
                              fill="#0F5132"
                            />
                          </div>
                          <span className="text-[11px] text-[#7A8A82] tabular-nums shrink-0">
                            {match.lastMessageAt}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-xs truncate ${
                              match.unreadCount > 0
                                ? 'text-[#111C17] font-semibold'
                                : 'text-[#6C7C74]'
                            }`}
                          >
                            {match.lastMessagePreview}
                          </p>
                          {match.unreadCount > 0 && (
                            <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#0F5132] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0">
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
