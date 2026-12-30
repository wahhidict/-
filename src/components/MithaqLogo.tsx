interface MithaqLogoProps {
  size?: number;
  className?: string;
  accentColor?: string;
  strokeColor?: string;
}

/**
 * Geometric eight-pointed Islamic star emblem representing harmony, trust, and covenant (ميثاق).
 */
export function MithaqLogo({
  size = 36,
  className = '',
  accentColor = '#C5A059',
  strokeColor = '#0F5132',
}: MithaqLogoProps) {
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
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="4"
        stroke={strokeColor}
        strokeWidth="2"
      />
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="4"
        transform="rotate(45 24 24)"
        stroke={accentColor}
        strokeWidth="2"
      />
      <circle cx="24" cy="24" r="5" stroke={strokeColor} strokeWidth="2" />
      <circle cx="24" cy="24" r="1.8" fill={accentColor} />
    </svg>
  );
}
