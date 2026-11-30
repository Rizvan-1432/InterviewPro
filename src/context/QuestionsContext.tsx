import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadQuestions } from '../api/loadQuestions';
import { QUESTIONS_BUMP_KEY, QUESTIONS_SYNC_CHANNEL } from '../lib/questionsSync';
import { QuestionsCatalogContext, type QuestionsState } from './questionsContextState';

export function QuestionsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QuestionsState>({
    status: 'loading',
    questions: [],
    source: null,
  });

  const bumpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) {
      setState({ status: 'loading', questions: [], source: null });
    }
    const { items, source } = await loadQuestions();
    setState({ status: 'ready', questions: items, source });
  }, []);

  const scheduleSilentRefresh = useCallback(() => {
    if (bumpTimer.current) clearTimeout(bumpTimer.current);
    bumpTimer.current = setTimeout(() => {
      void refresh({ silent: true });
    }, 250);
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { items, source } = await loadQuestions();
      if (!cancelled) {
        setState({ status: 'ready', questions: items, source });
      }
    })();
    return () => {
      cancelled = true;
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

  const value = useMemo(() => ({ state, reload }), [reload, state]);

  return <QuestionsCatalogContext.Provider value={value}>{children}</QuestionsCatalogContext.Provider>;
}