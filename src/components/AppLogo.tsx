type AppLogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** Иконка PWA — та же, что на главном экране телефона (`public/pwa-*.png`). */
export function AppLogo({ size = 40, className = '', title = 'InterviewPro' }: AppLogoProps) {
  return (
    <img
      className={className ? `app-logo ${className}` : 'app-logo'}
      src="/pwa-192x192.png"
      srcSet="/pwa-192x192.png 192w, /pwa-512x512.png 512w"
      sizes={`${size}px`}
      width={size}
      height={size}
      alt=""
      decoding="async"
      title={title}
    />
  );
}