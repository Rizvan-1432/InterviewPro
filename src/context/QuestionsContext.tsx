import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadQuestions, type LoadQuestionsResult } from '../api/loadQuestions';
import { defaultCatalogMeta } from '../lib/catalogStatus';
import { readQuestionsCache } from '../lib/questionsCache';
import { QUESTIONS_BUMP_KEY, QUESTIONS_SYNC_CHANNEL } from '../lib/questionsSync';
import {
  QuestionsCatalogContext,
  type CatalogMeta,
  type QuestionsState,
} from './questionsContextState';

function catalogMetaFromResult(result: LoadQuestionsResult, online: boolean): CatalogMeta {
  return defaultCatalogMeta({
    syncedAt: result.syncedAt ?? null,
    fromCache: Boolean(result.fromCache),
    offline: !online || (Boolean(result.networkError) && Boolean(result.fromCache)),
    fetchFailed: Boolean(result.networkError) && !result.fromCache && result.items.length === 0,
  });
}

function readyStateFromResult(result: LoadQuestionsResult, online: boolean): QuestionsState {
  const catalogMeta = catalogMetaFromResult(result, online);
  if (catalogMeta.fetchFailed && result.source === 'static' && result.items.length === 0) {
    return {
      status: 'error',
      questions: [],
      source: null,
      message:
        'Не удалось загрузить каталог с сервера и нет сохранённой копии. Откройте профиль и обновите каталог, когда появится сеть.',
      catalogMeta,
    };
  }
  return {
    status: 'ready',
    questions: result.items,
    source: result.source,
    catalogMeta,
  };
}

function initialQuestionsState(): QuestionsState {
  const cached = readQuestionsCache();
  if (cached && cached.questions.length > 0) {
    const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    return {
      status: 'ready',
      questions: cached.questions,
      source: 'api',
      catalogMeta: defaultCatalogMeta({
        syncedAt: cached.syncedAt,
        fromCache: true,
        offline: !online,
      }),
    };
  }
  return { status: 'loading', questions: [], source: null };
}

export function QuestionsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QuestionsState>(initialQuestionsState);
  const [online, setOnline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine,
  );

  const bumpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyResult = useCallback((result: LoadQuestionsResult, opts?: { keepOnSilentFail?: boolean }) => {
    setState((prev) => {
      if (opts?.keepOnSilentFail && result.networkError && prev.status === 'ready') {
        return {
          ...prev,
          catalogMeta: {
            ...prev.catalogMeta,
            offline: !navigator.onLine,
            fromCache: true,
          },
        };
      }
      return readyStateFromResult(result, navigator.onLine);
    });
  }, []);

  const refresh = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) {
      setState((prev) => ({
        status: 'loading',
        questions: prev.status === 'ready' || prev.status === 'error' ? prev.questions : [],
        source: null,
      }));
    }
    const result = await loadQuestions();
    applyResult(result, { keepOnSilentFail: opts?.silent });
  }, [applyResult]);

  const scheduleSilentRefresh = useCallback(() => {
    if (bumpTimer.current) clearTimeout(bumpTimer.current);
    bumpTimer.current = setTimeout(() => {
      void refresh({ silent: true });
    }, 250);
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await loadQuestions();
      if (!cancelled) {
        applyResult(result);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyResult]);

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      setState((prev) => {
        if (prev.status !== 'ready' && prev.status !== 'error') return prev;
        return {
          ...prev,
          catalogMeta: { ...prev.catalogMeta, offline: false },
        };
      });
    };
    const onOffline = () => {
      setOnline(false);
      setState((prev) => {
        if (prev.status !== 'ready') return prev;
        return {
          ...prev,
          catalogMeta: { ...prev.catalogMeta, offline: true, fromCache: true },
        };
      });
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') scheduleSilentRefresh();
    };

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(QUESTIONS_SYNC_CHANNEL);
      channel.onmessage = () => scheduleSilentRefresh();
    } catch {
      /* ignore */
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === QUESTIONS_BUMP_KEY) scheduleSilentRefresh();
    };

    window.addEventListener('focus', scheduleSilentRefresh);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('storage', onStorage);

    return () => {
      if (bumpTimer.current) clearTimeout(bumpTimer.current);
      window.removeEventListener('focus', scheduleSilentRefresh);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('storage', onStorage);
      channel?.close();
    };
  }, [scheduleSilentRefresh]);

  const reload = useCallback(() => refresh(), [refresh]);

  const value = useMemo(() => ({ state, reload, online }), [online, reload, state]);

  return <QuestionsCatalogContext.Provider value={value}>{children}</QuestionsCatalogContext.Provider>;
}