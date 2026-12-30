import { MessageCircle } from 'lucide-react';
import { getCopy } from '../i18n/translations';
import { Locale, UserProfile } from '../types/models';
import { AvatarView } from './AvatarView';
import { MawaddaLogo } from './MawaddaLogo';

interface MatchCelebrationModalProps {
  locale: Locale;
  currentUser: UserProfile;
  partner: UserProfile | null;
  onStartChat: (partnerId: string) => void;
  onClose: () => void;
}

export function MatchCelebrationModal({
  locale,
  currentUser,
  partner,
  onStartChat,
  onClose,
}: MatchCelebrationModalProps) {
  if (!partner) return null;
  const t = getCopy(locale);

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center p-5 bg-[#061E13]/82 backdrop-blur-md animate-fade-in">
      <div className="w-full bg-white dark:bg-[#15221C] rounded-[34px] p-6 text-center space-y-5 shadow-2xl animate-pop-in ring-1 ring-[#C6A15B]/30">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FBF6EA] dark:bg-[#232018] flex items-center justify-center">
          <MawaddaLogo size={30} primaryColor="#0F5132" accentColor="#C6A15B" />
        </div>

        {/* Interlocked Portraits */}
        <div className="flex items-center justify-center -space-x-4 space-x-reverse" dir="ltr">
          <div className="p-1 rounded-full bg-gradient-to-tr from-[#C6A15B] to-[#0F5132] -rotate-6 shadow-lg">
            <AvatarView
              initials={currentUser.displayInitials}
              name={locale === 'ar' ? currentUser.fullNameAr : currentUser.fullNameEn}
              avatarUrl={currentUser.avatarUrl}
              tone={currentUser.avatarTone}
              blurred={currentUser.photoBlurred}
              size="xl"
              className="ring-3 ring-white dark:ring-[#15221C]"
            />
          </div>
          <div className="p-1 rounded-full bg-gradient-to-tr from-[#0F5132] to-[#C6A15B] rotate-6 shadow-lg">
            <AvatarView
              initials={partner.displayInitials}
              name={locale === 'ar' ? partner.fullNameAr : partner.fullNameEn}
              avatarUrl={partner.avatarUrl}
              tone={partner.avatarTone}
              blurred={partner.photoBlurred}
              size="xl"
              className="ring-3 ring-white dark:ring-[#15221C]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl font-extrabold text-[#0F5132] dark:text-[#E2C68A]">
            {t.matchModalTitle}
          </h2>
          <p className="text-xs leading-6 text-[#4D5E55] dark:text-[#B9C8BF]">
            {t.matchModalDesc}
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => onStartChat(partner.id)}
            className="w-full min-h-[50px] rounded-2xl bg-[#0F5132] hover:bg-[#0A3B24] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.sendMessageNow}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-2xl bg-[#F3F5F3] dark:bg-[#1C2D25] text-[#4D5E55] dark:text-[#B9C8BF] text-xs font-bold cursor-pointer"
          >
            {t.keepBrowsing}
          </button>
        </div>
      </div>
    </div>
  );
}
