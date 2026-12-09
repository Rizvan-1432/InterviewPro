import { useEffect, useState } from 'react';

type UseAnswerTimerOptions = {
  enabled: boolean;
  seconds: number;
  onExpire?: () => void;
};

/** Таймер с нуля: перемонтируйте хук/компонент через key при смене карточки. */
export function useAnswerTimer({ enabled, seconds, onExpire }: UseAnswerTimerOptions) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (!enabled) return undefined;
    if (left <= 0) {
      onExpire?.();
      return undefined;
    }
    const id = window.setTimeout(() => {
      setLeft((v) => Math.max(0, v - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [enabled, left, onExpire]);

  return { left, expired: left <= 0 && enabled };
}
