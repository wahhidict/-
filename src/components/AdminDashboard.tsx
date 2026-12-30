import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  X,
  Ban,
  Check,
  ArrowRight,
  Code2,
  Eye,
} from 'lucide-react';
import { EDUCATION_LABELS, getMaritalLabel } from '../data/mockData';
import { ModerationReport, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';

interface AdminDashboardProps {
  profiles: UserProfile[];
  activeMatchesCount: number;
  reports: ModerationReport[];
  onApproveUser: (userId: string) => void;
  onRejectUser: (userId: string) => void;
  onBanUser: (reportId: string, userId: string) => void;
  onDismissReport: (reportId: string) => void;
  onSwitchToUser: () => void;
  onOpenExportModal: () => void;
}

/** Tiny clean inline sparkline for executive KPI feel */
function MiniSparkline({ color = '#C5A059', path }: { color?: string; path: string }) {
  return (
    <svg width="52" height="22" viewBox="0 0 52 22" fill="none" aria-hidden="true">
      <path
        d={path}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AdminDashboard({
  profiles,
  activeMatchesCount,
  reports,
  onApproveUser,
  onRejectUser,
  onBanUser,
  onDismissReport,
  onSwitchToUser,
  onOpenExportModal,
}: AdminDashboardProps) {
  const [section, setSection] = useState<'verifications' | 'reports'>('verifications');
  const [inspectedUser, setInspectedUser] = useState<UserProfile | null>(null);

  const pendingUsers = useMemo(
    () => profiles.filter((p) => p.accountStatus === 'pending'),
    [profiles]
  );

  const openReports = useMemo(() => reports.filter((r) => r.status === 'open'), [reports]);
  const resolvedReports = useMemo(() => reports.filter((r) => r.status !== 'open'), [reports]);

  const totalUsersCount = useMemo(
    () => profiles.filter((p) => p.accountStatus !== 'rejected').length,
    [profiles]
  );

  const bannedCount = useMemo(
    () => profiles.filter((p) => p.accountStatus === 'banned').length,
    [profiles]
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F4]">
      {/* Executive Obsidian-Emerald Header */}
      <header className="shrink-0 bg-gradient-to-br from-[#0F5132] via-[#0B3F27] to-[#072919] text-white px-4 pt-3 pb-4 space-y-4 z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/12 flex items-center justify-center shrink-0 text-[#E6CE97]">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[17px] font-extrabold leading-tight truncate">إدارة الجمعية</h1>
              <p className="text-[11px] text-white/75 truncate">الإشراف وتوثيق العضويات</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenExportModal}
              aria-label="تصدير المخطط البرمجي"
              className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/20 text-[#E6CE97] flex items-center justify-center cursor-pointer"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onSwitchToUser}
              className="min-h-[36px] px-3 rounded-full bg-[#C5A059] hover:bg-[#D1AC66] text-[#082416] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>التطبيق</span>
            </button>
          </div>
        </div>

        {/* Clean 2x2 KPI Cards with Subtle Sparklines */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white/[0.1] backdrop-blur-md rounded-2xl p-3.5 space-y-1">
            <p className="text-[11px] text-white/75">إجمالي المستخدمين</p>
            <div className="flex items-end justify-between">
              <span className="text-[26px] font-extrabold leading-none tabular-nums">
                {totalUsersCount}
              </span>
              <MiniSparkline color="#86D9AF" path="M2 18 L12 14 L22 15 L34 9 L50 5" />
            </div>
          </div>

          <div className="bg-white/[0.1] backdrop-blur-md rounded-2xl p-3.5 space-y-1">
            <p className="text-[11px] text-[#EED59F]">بانتظار التوثيق</p>
            <div className="flex items-end justify-between">
              <span className="text-[26px] font-extrabold leading-none tabular-nums text-[#F4E0AE]">
                {pendingUsers.length}
              </span>
              <MiniSparkline color="#EED59F" path="M2 12 L14 10 L24 14 L38 8 L50 11" />
            </div>
          </div>

          <div className="bg-white/[0.1] backdrop-blur-md rounded-2xl p-3.5 space-y-1">
            <p className="text-[11px] text-white/75">التوافقات النشطة</p>
            <div className="flex items-end justify-between">
              <span className="text-[26px] font-extrabold leading-none tabular-nums">
                {activeMatchesCount}
              </span>
              <MiniSparkline color="#9FE2C0" path="M2 19 L15 16 L28 11 L40 12 L50 6" />
            </div>
          </div>

          <div className="bg-white/[0.1] backdrop-blur-md rounded-2xl p-3.5 space-y-1">
            <p className="text-[11px] text-[#F5CFCF]">البلاغات المفتوحة</p>
            <div className="flex items-end justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[26px] font-extrabold leading-none tabular-nums">
                  {openReports.length}
                </span>
                {bannedCount > 0 && (
                  <span className="text-[10px] text-white/70 tabular-nums">
                    ({bannedCount} محظور)
                  </span>
                )}
              </div>
              <MiniSparkline color="#F2A4A4" path="M2 15 L14 17 L28 9 L38 14 L50 12" />
            </div>
          </div>
        </div>
      </header>

      {/* Segmented Queue Switcher */}
      <div className="shrink-0 px-4 pt-3 pb-1">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#E8ECE9] rounded-2xl">
          <button
            type="button"
            onClick={() => setSection('verifications')}
            className={`min-h-[40px] rounded-[13px] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              section === 'verifications'
                ? 'bg-white text-[#111C17] shadow-xs'
                : 'text-[#5C6D64]'
            }`}
          >
            طابور التوثيق <span className="tabular-nums">({pendingUsers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('reports')}
            className={`min-h-[40px] rounded-[13px] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              section === 'reports'
                ? 'bg-white text-[#9A2E2E] shadow-xs'
                : 'text-[#5C6D64]'
            }`}
          >
            البلاغات <span className="tabular-nums">({openReports.length})</span>
          </button>
        </div>
      </div>

      {/* Scrollable Admin Feed */}
      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3 pb-10 space-y-3.5">
        {section === 'verifications' ? (
          pendingUsers.length === 0 ? (
            <div className="card-elevated rounded-[28px] p-10 text-center space-y-2 mt-2">
              <UserCheck className="w-8 h-8 text-[#0F5132] mx-auto" aria-hidden="true" />
              <p className="text-sm font-extrabold text-[#111C17]">جميع الطلبات موثّقة</p>
              <p className="text-xs text-[#6C7C74] leading-6">
                لا توجد حسابات جديدة بانتظار المراجعة الآن.
              </p>
            </div>
          ) : (
            pendingUsers.map((user) => (
              <article
                key={user.id}
                className="bg-white rounded-[26px] p-4 card-elevated space-y-3.5 animate-card-enter"
              >
                <div className="flex items-center gap-3">
                  <AvatarView
                    initials={user.displayInitials}
                    name={user.fullName}
                    tone={user.avatarTone}
                    size="md"
                  />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[14.5px] font-extrabold text-[#111C17] truncate">
                        {user.fullName}
                      </h2>
                      <span className="text-[11px] font-bold text-[#9B7936] shrink-0">
                        قيد المراجعة
                      </span>
                    </div>
                    <p className="text-xs text-[#3D4D45] truncate">{user.profession}</p>
                    <p className="text-[11px] text-[#6C7C74]">
                      <span className="tabular-nums">{user.age} سنة</span> · {user.city} ·{' '}
                      {getMaritalLabel(user.maritalStatus, user.gender)}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-6 text-[#4A5B52] line-clamp-2">{user.bio}</p>

                <button
                  type="button"
                  onClick={() => setInspectedUser(user)}
                  className="text-[11.5px] font-bold text-[#0F5132] flex items-center gap-1.5 hover:underline cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>فحص كامل الملف والتفاصيل</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onRejectUser(user.id)}
                    className="w-11 h-11 rounded-2xl bg-[#F3F5F3] hover:bg-[#EAECEB] text-[#5C6D64] flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="رفض"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveUser(user.id)}
                    className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_8px_18px_-8px_rgba(15,81,50,0.5)] cursor-pointer"
                  >
                    <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                    <span>توثيق وتفعيل</span>
                  </button>
                </div>
              </article>
            ))
          )
        ) : (
          <div className="space-y-3.5">
            {openReports.length === 0 ? (
              <div className="card-elevated rounded-[28px] p-10 text-center space-y-2 mt-2">
                <ShieldCheck className="w-8 h-8 text-[#0F5132] mx-auto" aria-hidden="true" />
                <p className="text-sm font-extrabold text-[#111C17]">لا توجد بلاغات مفتوحة</p>
                <p className="text-xs text-[#6C7C74] leading-6">
                  أي بلاغ يرسله المستخدم من المحادثة سيظهر هنا فوراً للمراجعة.
                </p>
              </div>
            ) : (
              openReports.map((report) => (
                <article
                  key={report.id}
                  className="bg-white rounded-[26px] p-4 card-elevated space-y-3 animate-card-enter"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[15px] font-extrabold text-[#111C17]">
                        {report.reportedUserName}
                      </h2>
                      <p className="text-[11px] text-[#6C7C74]">
                        {report.reportedUserProfession} · {report.reportedUserCity}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#9A2E2E] shrink-0">
                      {report.createdAt}
                    </span>
                  </div>

                  <div className="text-xs space-y-1.5">
                    <p className="text-[#9A2E2E] font-bold">{report.reason}</p>
                    <p className="text-[#3D4D45] bg-[#FAF4F4] rounded-2xl p-3 leading-5">
                      {report.messageSnippet}
                    </p>
                    <p className="text-[11px] text-[#6C7C74]">
                      المُبلّغ: {report.reporterName}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onBanUser(report.id, report.reportedUserId)}
                      className="min-h-[44px] px-3 rounded-2xl bg-[#9A2E2E] hover:bg-[#822525] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Ban className="w-4 h-4" aria-hidden="true" />
                      <span>حظر نهائي</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissReport(report.id)}
                      className="min-h-[44px] px-3 rounded-2xl bg-[#F3F5F3] hover:bg-[#E7ECE9] text-[#4A5B52] text-xs font-bold cursor-pointer"
                    >
                      تجاهل وإغلاق
                    </button>
                  </div>
                </article>
              ))
            )}

            {resolvedReports.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-bold text-[#6C7C74] px-1">
                  بلاغات تمت معالجتها ({resolvedReports.length})
                </p>
                {resolvedReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-white rounded-2xl px-4 py-3 flex items-center justify-between text-xs card-elevated"
                  >
                    <span className="font-bold text-[#111C17] truncate">
                      {rep.reportedUserName}
                    </span>
                    <span
                      className={`font-bold shrink-0 ${
                        rep.status === 'banned' ? 'text-[#9A2E2E]' : 'text-[#0F5132]'
                      }`}
                    >
                      {rep.status === 'banned' ? 'تم الحظر النهائي' : 'مغلق'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inspect Pending User Bottom Sheet */}
      {inspectedUser && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-[#071D13]/50 backdrop-blur-[3px] animate-fade-in">
          <button
            type="button"
            aria-label="إغلاق"
            className="flex-1 w-full cursor-pointer"
            onClick={() => setInspectedUser(null)}
          />
          <div className="bg-white rounded-t-[32px] px-5 pt-3 pb-7 space-y-4 animate-sheet-up max-h-[82%] overflow-y-auto phone-scroll shadow-2xl">
            <div className="w-10 h-1 bg-[#D8DFDB] rounded-full mx-auto" />
            <div className="flex items-center gap-3.5">
              <AvatarView
                initials={inspectedUser.displayInitials}
                name={inspectedUser.fullName}
                tone={inspectedUser.avatarTone}
                size="lg"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-extrabold text-[#111C17] truncate">
                  {inspectedUser.fullName}
                </h3>
                <p className="text-xs text-[#5C6D64]">
                  {inspectedUser.profession} · {inspectedUser.city}
                </p>
                <p className="text-[11px] text-[#9B7936] mt-0.5 tabular-nums">
                  تاريخ التسجيل: {inspectedUser.joinedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedUser(null)}
                className="w-8 h-8 rounded-full bg-[#F3F5F3] flex items-center justify-center text-[#5C6D64] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-6">
              <div className="bg-[#F5F6F4] rounded-2xl p-3.5">
                <span className="font-bold text-[#0F5132] block mb-0.5">النبذة الشخصية</span>
                <p className="text-[#26352D]">{inspectedUser.bio}</p>
              </div>
              <div className="bg-[#F5F6F4] rounded-2xl p-3.5">
                <span className="font-bold text-[#0F5132] block mb-0.5">الالتزام والجدية</span>
                <p className="text-[#26352D]">{inspectedUser.commitmentNote}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 bg-[#F8F6F1] rounded-2xl p-3.5">
                <div>
                  <span className="text-[#7A8A82] block">الحالة الاجتماعية</span>
                  <span className="font-bold text-[#111C17]">
                    {getMaritalLabel(inspectedUser.maritalStatus, inspectedUser.gender)}
                  </span>
                </div>
                <div>
                  <span className="text-[#7A8A82] block">المؤهل</span>
                  <span className="font-bold text-[#111C17]">
                    {EDUCATION_LABELS[inspectedUser.education]}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onApproveUser(inspectedUser.id);
                  setInspectedUser(null);
                }}
                className="min-h-[46px] rounded-2xl bg-[#0F5132] text-white text-xs font-extrabold cursor-pointer"
              >
                توثيق وتفعيل
              </button>
              <button
                type="button"
                onClick={() => {
                  onRejectUser(inspectedUser.id);
                  setInspectedUser(null);
                }}
                className="min-h-[46px] rounded-2xl bg-[#F3F5F3] text-[#4A5B52] text-xs font-bold cursor-pointer"
              >
                رفض الطلب
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
