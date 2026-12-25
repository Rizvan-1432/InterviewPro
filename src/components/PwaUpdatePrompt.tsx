import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** На Android PWA кэш держит старую версию — показываем явное «Обновить». */
export function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_swUrl: string, registration: ServiceWorkerRegistration | undefined) {
      if (!registration) return;
      const check = () => void registration.update().catch(() => undefined);
      // Один раз после регистрации; не при каждом открытии из ярлыка — иначе лишние проверки WebAPK на Android.
      window.setTimeout(check, 10_000);
      window.setInterval(check, 24 * 60 * 60 * 1000);
    },
  });

  useEffect(() => {
    let reloading = false;
    const onController = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker?.addEventListener('controllerchange', onController);
    return () => navigator.serviceWorker?.removeEventListener('controllerchange', onController);
  }, []);

  if (!needRefresh) return null;

  return (
    <div className="pwa-update" role="dialog" aria-labelledby="pwa-update-title">
      <p id="pwa-update-title" className="pwa-update__text">
        Доступна новая версия InterviewPro
      </p>
      <div className="pwa-update__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => void updateServiceWorker(true)}
        >
          Обновить
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setNeedRefresh(false)}>
          Позже
        </button>
      </div>
    </div>
  );
}