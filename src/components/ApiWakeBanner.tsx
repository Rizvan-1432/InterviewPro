import { useEffect, useState } from 'react';
import { API_WAKE_EVENT, isApiWaking, type ApiWakeDetail } from '../lib/apiWake';

export function ApiWakeBanner() {
  const [waking, setWaking] = useState(() => isApiWaking());

  useEffect(() => {
    const onWake = (event: Event) => {
      const detail = (event as CustomEvent<ApiWakeDetail>).detail;
      setWaking(Boolean(detail?.waking) || isApiWaking());
    };
    window.addEventListener(API_WAKE_EVENT, onWake);
    return () => window.removeEventListener(API_WAKE_EVENT, onWake);
  }, []);

  if (!waking) return null;

  return (
    <div className="api-wake" role="status" aria-live="polite">
      Сервер просыпается, подождите несколько секунд…
    </div>
  );
}
