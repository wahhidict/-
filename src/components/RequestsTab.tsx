import { useMemo, useState } from 'react';
import { Check, X, MessageCircle, Clock, BadgeCheck } from 'lucide-react';
import { getMaritalLabel } from '../data/mockData';
import { ConnectionRequest, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';

interface RequestsTabProps {
  currentUser: UserProfile;
  profiles: UserProfile[];
  requests: ConnectionRequest[];
  onAcceptRequest: (requestId: string) => void;
  onRejectRequest: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
  onOpenChatWithPartner: (partnerId: string) => void;
}

export function RequestsTab({
  currentUser,
  profiles,
  requests,
  onAcceptRequest,
  onRejectRequest,
  onCancelRequest,
  onOpenChatWithPartner,
}: RequestsTabProps) {
  const [segment, setSegment] = useState<'incoming' | 'sent'>('incoming');

  const profileById = useMemo(() => {
    const map = new Map<string, UserProfile>();
    profiles.forEach((p) => map.set(p.id, p));
    return map;
  }, [profiles]);

  const incomingRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.receiverId === currentUser.id && r.status === 'pending'
      ),
    [requests, currentUser.id]
  );

  const sentRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.senderId === currentUser.id && r.status !== 'cancelled'
      ),
    [requests, currentUser.id]
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F4]">
      <header className="shrink-0 bg-[#F5F6F4]/92 backdrop-blur-xl px-4 pt-3 pb-3 space-y-3 z-20">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#111C17] leading-tight tracking-tight">
            الطلبات
          </h1>
          <p className="text-xs text-[#6C7C74] mt-0.5">
            قبول أي طلب يفتح محادثة آمنة ومخصصة تلقائياً
          </p>
        </div>

        {/* Sleek Pill Segmented Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#E8ECE9] rounded-2xl">
          <button
            type="button"
            onClick={() => setSegment('incoming')}
            className={`min-h-[40px] rounded-[13px] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              segment === 'incoming'
                ? 'bg-white text-[#111C17] shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
                : 'text-[#5C6D64] hover:text-[#111C17]'
            }`}
          >
            واردة <span className="tabular-nums">({incomingRequests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSegment('sent')}
            className={`min-h-[40px] rounded-[13px] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              segment === 'sent'
                ? 'bg-white text-[#111C17] shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
                : 'text-[#5C6D64] hover:text-[#111C17]'
            }`}
          >
            مرسلة <span className="tabular-nums">({sentRequests.length})</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-1 pb-28 space-y-4">
        {segment === 'incoming' ? (
          incomingRequests.length === 0 ? (
            <div className="card-elevated rounded-[30px] p-10 text-center space-y-2 mt-4">
              <p className="text-base font-extrabold text-[#111C17]">صندوق الطلبات هادئ</p>
              <p className="text-xs text-[#6C7C74] leading-6 max-w-[230px] mx-auto">
                ستظهر هنا طلبات التواصل الجادة الجديدة لمراجعتها والموافقة عليها أو الاعتذار عنها بلطف.
              </p>
            </div>
          ) : (
            incomingRequests.map((req) => {
              const sender = profileById.get(req.senderId);
              if (!sender) return null;

              return (
                <article
                  key={req.id}
                  className="bg-white rounded-[28px] p-4 card-elevated space-y-4 animate-card-enter"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative p-0.5 rounded-full bg-gradient-to-tr from-[#C5A059] to-[#0F5132]">
                      <AvatarView
                        initials={sender.displayInitials}
                        name={sender.fullName}
                        avatarUrl={sender.avatarUrl}
                        tone={sender.avatarTone}
                        blurred={sender.photoBlurred}
                        size="lg"
                        className="ring-2 ring-white"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 min-w-0">
                          <h2 className="text-[16px] font-extrabold text-[#111C17] truncate">
                            {sender.fullName}
                          </h2>
                          <BadgeCheck
                            className="w-4 h-4 text-[#DFC386] shrink-0"
                            fill="#0F5132"
                          />
                        </div>
                        <span className="text-[11px] text-[#7A8A82] shrink-0">
                          {req.createdAt}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#3D4D45] truncate">
                        {sender.profession}
                      </p>
                      <p className="text-[11.5px] text-[#6C7C74]">
                        <span className="tabular-nums">{sender.age} سنة</span> · {sender.city} ·{' '}
                        {getMaritalLabel(sender.maritalStatus, sender.gender)}
                      </p>
                    </div>
                  </div>

                  {/* Editorial Quote Box */}
                  <div className="bg-[#F8F6F1] rounded-2xl p-3.5 space-y-1">
                    <span className="text-[10.5px] font-bold text-[#9B7936]">رسالة تعريفية</span>
                    <p className="text-[13px] leading-6 text-[#26352D]">
                      {req.introMessage}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onRejectRequest(req.id)}
                      className="w-12 h-12 rounded-2xl bg-[#F3F5F3] hover:bg-[#EAECEB] text-[#5C6D64] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      aria-label="رفض الطلب"
                      title="رفض"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAcceptRequest(req.id)}
                      className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] active:scale-[0.985] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(15,81,50,0.5)] transition-all cursor-pointer"
                    >
                      <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                      <span>قبول وفتح المحادثة</span>
                    </button>
                  </div>
                </article>
              );
            })
          )
        ) : sentRequests.length === 0 ? (
          <div className="card-elevated rounded-[30px] p-10 text-center space-y-2 mt-4">
            <p className="text-base font-extrabold text-[#111C17]">لم ترسل طلبات بعد</p>
            <p className="text-xs text-[#6C7C74] leading-6 max-w-[230px] mx-auto">
              تصفّح الملفات الموثّقة في الاستكشاف وأرسل رسالة تعريفية محترمة عند الإعجاب.
            </p>
          </div>
        ) : (
          sentRequests.map((req) => {
            const receiver = profileById.get(req.receiverId);
            if (!receiver) return null;

            return (
              <article
                key={req.id}
                className="bg-white rounded-[26px] p-4 card-elevated space-y-3 animate-card-enter"
              >
                <div className="flex items-center gap-3.5">
                  <AvatarView
                    initials={receiver.displayInitials}
                    name={receiver.fullName}
                    avatarUrl={receiver.avatarUrl}
                    tone={receiver.avatarTone}
                    blurred={receiver.photoBlurred}
                    size="md"
                    showBlurIndicator
                  />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[15px] font-extrabold text-[#111C17] truncate">
                        {receiver.fullName}
                      </h2>
                      <span className="text-[11px] text-[#7A8A82] shrink-0">
                        {req.createdAt}
                      </span>
                    </div>
                    <p className="text-xs text-[#6C7C74]">
                      <span className="tabular-nums">{receiver.age} سنة</span> · {receiver.city}
                    </p>
                    <div className="pt-0.5 text-[11.5px] font-bold">
                      {req.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 text-[#9B7936]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>بانتظار الرد</span>
                        </span>
                      )}
                      {req.status === 'accepted' && (
                        <span className="inline-flex items-center gap-1 text-[#0F5132]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>تم القبول</span>
                        </span>
                      )}
                      {req.status === 'rejected' && (
                        <span className="text-[#7A8A82]">تم الاعتذار عن الطلب</span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-xs leading-6 text-[#4A5B52] bg-[#F5F6F4] rounded-2xl p-3">
                  {req.introMessage}
                </p>

                {req.status === 'accepted' ? (
                  <button
                    type="button"
                    onClick={() => onOpenChatWithPartner(receiver.id)}
                    className="w-full min-h-[44px] rounded-2xl bg-[#EAF2ED] text-[#0F5132] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>فتح المحادثة</span>
                  </button>
                ) : req.status === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => onCancelRequest(req.id)}
                    className="w-full min-h-[40px] rounded-2xl bg-[#F3F5F3] hover:bg-[#EAECEB] text-[#5C6D64] text-xs font-bold cursor-pointer"
                  >
                    إلغاء الطلب
                  </button>
                ) : null}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
