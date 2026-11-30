type AppLogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** Векторный логотип — всегда виден на тёмном фоне (PNG в шапке сливался с #111412). */
export function AppLogo({ size = 40, className = '', title = 'InterviewPro' }: AppLogoProps) {
  const cn = className ? `app-logo ${className}` : 'app-logo';
  return (
    <svg
      className={cn}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id="ip-logo-fill" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D7FF65" />
          <stop offset="100%" stopColor="#A6C957" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#1B211D" />
      <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#ip-logo-fill)" />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fill="#141612"
        fontSize="22"
        fontWeight="700"
        fontFamily="Manrope, system-ui, sans-serif"
      >
        IP
      </text>
    </svg>
  );
}