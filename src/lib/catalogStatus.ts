import type { CatalogMeta, QuestionsState } from '../context/questionsContextState';
import { ruQuestions } from '../utils/ruPlural';

export function formatCatalogSyncedAt(ms: number | null): string {
  if (!ms) return 'неизвестно';
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(ms);
}

export function describeCatalogForProfile(state: QuestionsState, total: number): string {
  if (state.status === 'loading') return 'Обновление…';
  if (state.status === 'error') {
    return state.message;
  }

  const meta = state.catalogMeta;
  const synced = formatCatalogSyncedAt(meta.syncedAt);
  const count = ruQuestions(total);

  if (meta.offline || meta.fromCache) {
    return `Офлайн / кэш · ${count} · сохранено ${synced}`;
  }
  if (state.source === 'api') {
    return `Сервер API · ${count} · обновлено ${synced}`;
  }
  return `Локально · ${count}. Запустите API или нажмите «Обновить каталог».`;
}

export function shouldShowCatalogBanner(state: QuestionsState): boolean {
  if (state.status === 'error') return true;
  if (state.status !== 'ready') return false;
  if (state.questions.length === 0) return true;
  return state.catalogMeta.offline || state.catalogMeta.fromCache;
}

export function catalogBannerMessage(state: QuestionsState): string | null {
  if (state.status === 'error') return state.message;
  if (state.status !== 'ready') return null;

  const meta = state.catalogMeta;
  const synced = formatCatalogSyncedAt(meta.syncedAt);

  if (state.questions.length === 0) {
    if (meta.fetchFailed || meta.offline) {
      return 'Каталог не загружен. Подключите интернет и обновите каталог в профиле.';
    }
    return 'В базе пока нет вопросов. Добавьте их в админке и обновите каталог в профиле.';
  }

  if (meta.offline) {
    return `Нет сети — показываем сохранённый каталог (${state.questions.length} вопр.) от ${synced}.`;
  }
  if (meta.fromCache) {
    return `Сервер недоступен — показываем последний сохранённый каталог от ${synced}.`;
  }
  return null;
}

export function defaultCatalogMeta(partial?: Partial<CatalogMeta>): CatalogMeta {
  return {
    syncedAt: partial?.syncedAt ?? null,
    fromCache: partial?.fromCache ?? false,
    offline: partial?.offline ?? false,
    fetchFailed: partial?.fetchFailed ?? false,
  };
}