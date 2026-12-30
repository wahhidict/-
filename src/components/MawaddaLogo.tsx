interface MawaddaLogoProps {
  size?: number;
  className?: string;
  primaryColor?: string;
  accentColor?: string;
}

/**
 * Original geometric monogram emblem for Mawadda (مَوَدَّة) —
 * two serene intersecting arches forming a quiet covenant heart inside an eight-point balance ring.
 */
export function MawaddaLogo({
  size = 36,
  className = '',
  primaryColor = '#0F5132',
  accentColor = '#C6A15B',
}: MawaddaLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="20" stroke={accentColor} strokeWidth="1.75" opacity="0.7" />
      <path
        d="M24 34C24 34 12.5 26.8 12.5 18.8C12.5 15.1 15.4 12.5 18.8 12.5C21.2 12.5 23 13.8 24 15.6C25 13.8 26.8 12.5 29.2 12.5C32.6 12.5 35.5 15.1 35.5 18.8C35.5 26.8 24 34 24 34Z"
        stroke={primaryColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 20.5C21 18.2 27 18.2 28.5 20.5"
        stroke={accentColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24.5" r="2.2" fill={accentColor} />
    </svg>
  );
}
