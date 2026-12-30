import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { ToastNotice } from '../types/models';

interface ToastProps {
  notice: ToastNotice | null;
}

export function Toast({ notice }: ToastProps) {
  if (!notice) return null;

  const toneClasses: Record<ToastNotice['tone'], string> = {
    emerald: 'bg-[#0C3522]/95 text-white ring-1 ring-white/15',
    gold: 'bg-[#8D6C2D]/95 text-white ring-1 ring-white/15',
    danger: 'bg-[#8C2626]/95 text-white ring-1 ring-white/15',
    neutral: 'bg-[#17211C]/95 text-white ring-1 ring-white/15',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute top-14 sm:top-[58px] inset-x-4 z-50 flex justify-center animate-pop-in"
    >
      <div
        className={`max-w-full flex items-center gap-2 px-4 py-2.5 rounded-full backdrop-blur-xl shadow-[0_14px_34px_-10px_rgba(0,0,0,0.4)] text-xs font-bold leading-snug ${toneClasses[notice.tone]}`}
      >
        {notice.tone === 'emerald' && <CheckCircle2 className="w-4 h-4 text-[#93DFB6] shrink-0" />}
        {notice.tone === 'danger' && <AlertTriangle className="w-4 h-4 text-[#F8B4B4] shrink-0" />}
        {(notice.tone === 'gold' || notice.tone === 'neutral') && (
          <Info className="w-4 h-4 text-[#F0D8A4] shrink-0" />
        )}
        <span>{notice.message}</span>
      </div>
    </div>
  );
}
