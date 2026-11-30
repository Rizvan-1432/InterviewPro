import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';

type BackNavigationApi = {
  /** Регистрирует слой «назад» (добавляет запись в history). Возвращает функцию снятия. */
  register: (onBack: () => void) => () => void;
  /** Закрытие слоя кнопкой UI — синхронизирует history без повторного вызова onBack. */
  dismissTop: () => void;
};

const BackNavigationContext = createContext<BackNavigationApi | null>(null);

export function BackNavigationProvider({ children }: { children: ReactNode }) {
  const layersRef = useRef<Array<() => void>>([]);
  const ignorePopRef = useRef(false);

  useEffect(() => {
    const url = window.location.href;
    const state = window.history.state as { ipApp?: boolean } | null;
    if (!state?.ipApp) {
      window.history.replaceState({ ipApp: true }, '', url);
    }
    window.history.pushState({ ipGuard: true }, '', url);

    const onPopState = () => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false;
        return;
      }

      const layers = layersRef.current;
      if (layers.length > 0) {
        const handler = layers.pop();
        handler?.();
        window.history.pushState({ ipGuard: true }, '', window.location.href);
        return;
      }

      window.history.pushState({ ipGuard: true }, '', window.location.href);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const register = useCallback((onBack: () => void) => {
    layersRef.current.push(onBack);
    window.history.pushState({ ipLayer: layersRef.current.length }, '', window.location.href);

    return () => {
      const idx = layersRef.current.lastIndexOf(onBack);
      if (idx >= 0) layersRef.current.splice(idx, 1);
    };
  }, []);

  const dismissTop = useCallback(() => {
    if (layersRef.current.length > 0) {
      layersRef.current.pop();
    }
    ignorePopRef.current = true;
    window.history.back();
  }, []);

  const value = useMemo(() => ({ register, dismissTop }), [dismissTop, register]);

  return (
    <BackNavigationContext.Provider value={value}>{children}</BackNavigationContext.Provider>
  );
}

export function useBackNavigation() {
  const ctx = useContext(BackNavigationContext);
  if (!ctx) {
    throw new Error('useBackNavigation must be used within BackNavigationProvider');
  }
  return ctx;
}

/** Активный слой: свайп/кнопка «назад» вызывают onBack (без dismissTop). */
export function useBackLayer(active: boolean, onBack: () => void) {
  const { register } = useBackNavigation();
  const handlerRef = useRef(onBack);

  useEffect(() => {
    handlerRef.current = onBack;
  }, [onBack]);

  useEffect(() => {
    if (!active) return;
    return register(() => handlerRef.current());
  }, [active, register]);
}