import { useId } from 'react';

type AppLogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** Символ: карточка + галочка + дуга прогресса (как в тренажёре). */
export function AppLogo({ size = 40, className = '', title = 'InterviewPro' }: AppLogoProps) {
  const uid = useId().replace(/:/g, '');
  const glowId = `logo-glow-${uid}`;
  const cn = className ? `app-logo ${className}` : 'app-logo';

  return (
    <svg className={cn} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title}>
      <title>{title}</title>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#D7FF65" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#D7FF65" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#121614" />
      <rect width="64" height="64" rx="14" fill={`url(#${glowId})`} />
      <path
        d="M 50 32 A 18 18 0 0 1 18 32"
        fill="none"
        stroke="#A6C957"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M 18 32 A 18 18 0 0 1 28 18"
        fill="none"
        stroke="#D7FF65"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <rect x="17" y="22" width="30" height="24" rx="5" fill="#222923" stroke="#D7FF65" strokeWidth="1.5" />
      <path
        d="M 24 33 L 29.5 38.5 L 41 27"
        fill="none"
        stroke="#D7FF65"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="37" cy="18" r="2.5" fill="#D7FF65" />
    </svg>
  );
}