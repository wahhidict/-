import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  X,
  Ban,
  Check,
  ArrowRight,
  ArrowLeft,
  Code2,
} from 'lucide-react';
import { getMaritalLabel } from '../data/mockData';
import { getCopy } from '../i18n/translations';
import { Locale, ModerationReport, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';

interface AdminDashboardProps {
  locale: Locale;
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

function MiniSparkline({ color, path }: { color: string; path: string }) {
  return (
    <svg width="48" height="20" viewBox="0 0 48 20" fill="none" aria-hidden="true">
      <path d={path} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AdminDashboard({
  locale,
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
  const t = getCopy(locale);
  const [section, setSection] = useState<'verifications' | 'reports'>('verifications');
  const BackIcon = locale === 'ar' ? ArrowRight : ArrowLeft;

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

  const nameOf = (p: UserProfile) => (locale === 'ar' ? p.fullNameAr : p.fullNameEn);
  const cityOf = (p: UserProfile) => (locale === 'ar' ? p.cityAr : p.cityEn);
  const profOf = (p: UserProfile) => (locale === 'ar' ? p.professionAr : p.professionEn);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F6F3] dark:bg-[#0E1713]">
      <header className="shrink-0 bg-gradient-to-br from-[#0F5132] via-[#0B3F27] to-[#072919] text-white px-4 pt-3 pb-4 space-y-4 z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/12 flex items-center justify-center shrink-0 text-[#E2C68A]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[16px] font-extrabold leading-tight truncate">{t.adminTitle}</h1>
              <p className="text-[11px] text-white/75 truncate">{t.adminSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenExportModal}
              aria-label="Export SQL"
              className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/20 text-[#E2C68A] flex items-center justify-center cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSwitchToUser}
              className="min-h-[36px] px-3 rounded-full bg-[#C6A15B] text-[#082416] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <BackIcon className="w-3.5 h-3.5" />
              <span>{t.brandName}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 space-y-1">
            <p className="text-[10.5px] text-white/75">{t.totalUsers}</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-extrabold tabular-nums leading-none">
                {totalUsersCount}
              </span>
              <MiniSparkline color="#86D9AF" path="M2 16 L12 12 L24 14 L36 7 L46 4" />
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 space-y-1">
            <p className="text-[10.5px] text-[#EED59F]">{t.pendingApproval}</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-extrabold tabular-nums leading-none text-[#F4E0AE]">
                {pendingUsers.length}
              </span>
              <MiniSparkline color="#EED59F" path="M2 11 L14 9 L26 13 L38 7 L46 10" />
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 space-y-1">
            <p className="text-[10.5px] text-white/75">{t.activeMatchesStat}</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-extrabold tabular-nums leading-none">
                {activeMatchesCount}
              </span>
              <MiniSparkline color="#9FE2C0" path="M2 17 L14 14 L26 10 L38 11 L46 5" />
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 space-y-1">
            <p className="text-[10.5px] text-[#F5CFCF]">{t.openReports}</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-extrabold tabular-nums leading-none">
                {openReports.length}
              </span>
              <MiniSparkline color="#F2A4A4" path="M2 13 L14 15 L26 8 L38 12 L46 10" />
            </div>
          </div>
        </div>
      </header>

      <div className="shrink-0 px-4 pt-3 pb-1">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#E5EAE6] dark:bg-[#1C2D25] rounded-2xl">
          <button
            type="button"
            onClick={() => setSection('verifications')}
            className={`min-h-[40px] rounded-[13px] text-xs font-bold cursor-pointer ${
              section === 'verifications'
                ? 'bg-white dark:bg-[#15221C] text-[#111C17] dark:text-[#EEF3F0] shadow-xs'
                : 'text-[#5C6D64] dark:text-[#8FA499]'
            }`}
          >
            {t.verificationsTab} ({pendingUsers.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('reports')}
            className={`min-h-[40px] rounded-[13px] text-xs font-bold cursor-pointer ${
              section === 'reports'
                ? 'bg-white dark:bg-[#15221C] text-[#9A2E2E] dark:text-[#F5A3A3] shadow-xs'
                : 'text-[#5C6D64] dark:text-[#8FA499]'
            }`}
          >
            {t.reportsTab} ({openReports.length})
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3 pb-10 space-y-3.5">
        {section === 'verifications' ? (
          pendingUsers.length === 0 ? (
            <div className="card-elevated rounded-[28px] p-10 text-center space-y-2">
              <UserCheck className="w-8 h-8 text-[#0F5132] dark:text-[#8EE0B5] mx-auto" />
              <p className="text-sm font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
                {locale === 'ar' ? 'تمت مراجعة جميع الطلبات' : 'All requests reviewed'}
              </p>
            </div>
          ) : (
            pendingUsers.map((user) => (
              <article key={user.id} className="card-elevated rounded-[26px] p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <AvatarView initials={user.displayInitials} name={nameOf(user)} tone={user.avatarTone} size="md" />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-sm font-extrabold text-[#111C17] dark:text-[#EEF3F0] truncate">
                      {nameOf(user)}
                    </h2>
                    <p className="text-xs text-[#4D5E55] dark:text-[#B9C8BF] truncate">
                      {profOf(user)}
                    </p>
                    <p className="text-[11px] text-[#708078] dark:text-[#8FA499]">
                      {user.age} · {cityOf(user)} · {getMaritalLabel(user.maritalStatus, user.gender, locale)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onRejectUser(user.id)}
                    aria-label={t.reject}
                    className="w-11 h-11 rounded-2xl bg-[#F0F3F0] dark:bg-[#1C2D25] text-[#5C6D64] dark:text-[#9CB0A5] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveUser(user.id)}
                    className="flex-1 min-h-[44px] rounded-2xl bg-[#0F5132] dark:bg-[#C6A15B] text-white dark:text-[#082416] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{t.approveVerify}</span>
                  </button>
                </div>
              </article>
            ))
          )
        ) : (
          <div className="space-y-3">
            {openReports.length === 0 ? (
              <div className="card-elevated rounded-[28px] p-10 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-[#0F5132] dark:text-[#8EE0B5] mx-auto" />
                <p className="text-sm font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
                  {locale === 'ar' ? 'سجل البلاغات نظيف' : 'No open reports'}
                </p>
              </div>
            ) : (
              openReports.map((report) => (
                <article key={report.id} className="card-elevated rounded-[26px] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-extrabold text-[#111C17] dark:text-[#EEF3F0]">
                        {report.reportedUserName}
                      </h2>
                      <p className="text-[11px] text-[#708078] dark:text-[#8FA499]">
                        {report.reportedUserProfession} · {report.reportedUserCity}
                      </p>
                    </div>
                    <span className="text-[10.5px] font-bold text-[#9A2E2E] dark:text-[#F5A3A3]">
                      {report.createdAt}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#9A2E2E] dark:text-[#F5A3A3]">{report.reason}</p>
                  <p className="text-xs text-[#3D4D45] dark:text-[#B9C8BF] bg-[#FAF4F4] dark:bg-[#2A1A1A] rounded-2xl p-3">
                    {report.messageSnippet}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onBanUser(report.id, report.reportedUserId)}
                      className="min-h-[42px] rounded-2xl bg-[#9A2E2E] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Ban className="w-4 h-4" />
                      <span>{t.banUser}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissReport(report.id)}
                      className="min-h-[42px] rounded-2xl bg-[#F0F3F0] dark:bg-[#1C2D25] text-[#4D5E55] dark:text-[#B9C8BF] text-xs font-bold cursor-pointer"
                    >
                      {t.dismissReport}
                    </button>
                  </div>
                </article>
              ))
            )}

            {resolvedReports.map((rep) => (
              <div
                key={rep.id}
                className="card-elevated rounded-2xl px-4 py-3 flex items-center justify-between text-xs"
              >
                <span className="font-bold text-[#111C17] dark:text-[#EEF3F0]">{rep.reportedUserName}</span>
                <span className={rep.status === 'banned' ? 'text-[#9A2E2E] font-bold' : 'text-[#0F5132] font-bold'}>
                  {rep.status === 'banned' ? (locale === 'ar' ? 'محظور' : 'Banned') : (locale === 'ar' ? 'مغلق' : 'Dismissed')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
