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
  /** Есть ли активный оверлей/вложенный слой, который должен перехватить Back. */
  hasLayers: () => boolean;
};

const BackNavigationContext = createContext<BackNavigationApi | null>(null);

type BackLayerEntry = {
  onBack: () => void;
  returnFocus: HTMLElement | null;
};

function restoreFocus(el: HTMLElement | null) {
  if (el?.isConnected) el.focus({ preventScroll: true });
}

export function BackNavigationProvider({ children }: { children: ReactNode }) {
  const layersRef = useRef<BackLayerEntry[]>([]);
  const ignorePopRef = useRef(false);
  const dismissFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onPopState = () => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false;
        return;
      }

      const layers = layersRef.current;
      if (layers.length > 0) {
        const layer = layers.pop();
        layer?.onBack();
        restoreFocus(layer?.returnFocus ?? null);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const register = useCallback((onBack: () => void) => {
    const entry: BackLayerEntry = {
      onBack,
      returnFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
    };

    layersRef.current.push(entry);
    window.history.pushState(
      { ipLayer: layersRef.current.length, ipOverlay: true },
      '',
      window.location.href,
    );

    return () => {
      const idx = layersRef.current.indexOf(entry);
      if (idx >= 0) layersRef.current.splice(idx, 1);
    };
  }, []);

  const dismissTop = useCallback(() => {
    const layer = layersRef.current.at(-1);
    if (!layer) return;
    dismissFocusRef.current = layer.returnFocus;
    layersRef.current.pop();
    ignorePopRef.current = true;
    window.history.back();
    queueMicrotask(() => {
      restoreFocus(dismissFocusRef.current);
      dismissFocusRef.current = null;
    });
  }, []);

  const hasLayers = useCallback(() => layersRef.current.length > 0, []);

  const value = useMemo(
    () => ({ register, dismissTop, hasLayers }),
    [dismissTop, hasLayers, register],
  );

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
