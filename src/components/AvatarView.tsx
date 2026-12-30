import { useState } from 'react';
import { Lock } from 'lucide-react';

interface AvatarViewProps {
  initials: string;
  name: string;
  avatarUrl?: string;
  tone?: string;
  blurred?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  shape?: 'circle' | 'rounded' | 'card';
  showBlurIndicator?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarViewProps['size']>, string> = {
  xs: 'w-9 h-9 text-[11px]',
  sm: 'w-11 h-11 text-xs',
  md: 'w-13 h-13 text-sm',
  lg: 'w-16 h-16 text-base',
  xl: 'w-20 h-20 text-xl',
  hero: 'w-full h-full text-5xl',
};

const SHAPE_CLASSES: Record<NonNullable<AvatarViewProps['shape']>, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-[20px]',
  card: 'rounded-none',
};

/**
 * Generates rich, cohesive editorial gradients for monogram privacy artwork
 * so profiles without uploaded portraits look as refined as magazine photography.
 */
function getEditorialGradient(tone: string): string {
  const map: Record<string, string> = {
    '#0F5132': 'radial-gradient(circle at 22% 18%, #1F7A50 0%, #0D442A 54%, #072617 100%)',
    '#1D5B47': 'radial-gradient(circle at 75% 20%, #2B7E63 0%, #144A39 58%, #0A291F 100%)',
    '#8C6E34': 'radial-gradient(circle at 28% 20%, #B8934A 0%, #6F5422 60%, #3E2E11 100%)',
    '#2E5A49': 'radial-gradient(circle at 70% 15%, #467F68 0%, #1F4436 58%, #0D231B 100%)',
    '#406B58': 'radial-gradient(circle at 20% 25%, #5E8E78 0%, #294E3E 60%, #142B21 100%)',
    '#7D6333': 'radial-gradient(circle at 78% 18%, #C09A55 0%, #6A5226 58%, #362811 100%)',
    '#235A42': 'radial-gradient(circle at 25% 18%, #357E5E 0%, #194532 58%, #0B251A 100%)',
    '#6B5832': 'radial-gradient(circle at 72% 20%, #9E824B 0%, #574523 60%, #2E2311 100%)',
    '#1B4B39': 'radial-gradient(circle at 25% 22%, #2F755A 0%, #133B2C 60%, #081F16 100%)',
    '#8A6D3B': 'radial-gradient(circle at 30% 15%, #C6A361 0%, #6F5529 58%, #3B2B12 100%)',
  };
  return (
    map[tone] ||
    `radial-gradient(circle at 25% 20%, #216E49 0%, ${tone} 55%, #092719 100%)`
  );
}

export function AvatarView({
  initials,
  name,
  avatarUrl,
  tone = '#0F5132',
  blurred = false,
  size = 'md',
  shape = 'circle',
  showBlurIndicator = false,
  className = '',
}: AvatarViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const canShowImage = Boolean(avatarUrl) && !imgFailed;
  const isHero = size === 'hero';

  return (
    <div
      className={`relative shrink-0 overflow-hidden flex items-center justify-center font-bold select-none ${SIZE_CLASSES[size]} ${SHAPE_CLASSES[shape]} ${className}`}
      style={{
        background: canShowImage ? '#E6ECE8' : getEditorialGradient(tone),
      }}
      aria-label={name}
    >
      {canShowImage ? (
        <img
          src={avatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover object-top transition-[filter,transform] duration-500 ease-out ${
            blurred ? 'blur-xl scale-115 saturate-90' : ''
          }`}
        />
      ) : (
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Refined geometric Islamic star watermark SVG for luxury privacy portraits */}
          <svg
            viewBox="0 0 200 200"
            className={`absolute inset-0 w-full h-full pointer-events-none ${
              isHero ? 'opacity-[0.14]' : 'opacity-[0.18]'
            }`}
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="46"
              y="46"
              width="108"
              height="108"
              rx="10"
              stroke="#E9CFA0"
              strokeWidth={isHero ? 1.5 : 3}
            />
            <rect
              x="46"
              y="46"
              width="108"
              height="108"
              rx="10"
              transform="rotate(45 100 100)"
              stroke="#FFFFFF"
              strokeWidth={isHero ? 1.2 : 2.5}
            />
            <circle
              cx="100"
              cy="100"
              r="72"
              stroke="#E9CFA0"
              strokeWidth={isHero ? 0.8 : 1.5}
              strokeDasharray="4 6"
            />
            <circle
              cx="100"
              cy="100"
              r="42"
              stroke="#FFFFFF"
              strokeWidth={isHero ? 1 : 2}
              opacity="0.6"
            />
          </svg>

          {isHero ? (
            <div className="relative z-10 flex flex-col items-center gap-3 -mt-12">
              <div className="w-24 h-24 rounded-full border border-[#E9CFA0]/40 bg-white/8 backdrop-blur-md flex items-center justify-center shadow-inner">
                <span className="text-3xl font-bold text-white tracking-wider font-display">
                  {initials}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#EBD6A8]/90 tracking-wide">
                صورة محفوظة بالخصوصية التامة
              </span>
            </div>
          ) : (
            <span className="relative z-10 text-white/95 tracking-wide font-display font-bold">
              {initials}
            </span>
          )}
        </div>
      )}

      {blurred && canShowImage && showBlurIndicator && !isHero && (
        <div className="absolute inset-0 bg-[#0A311F]/22 flex items-center justify-center">
          <span className="w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-md ring-1 ring-white/25">
            <Lock className="w-3 h-3" aria-hidden="true" />
          </span>
        </div>
      )}
    </div>
  );
}
