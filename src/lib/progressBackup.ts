import type { ProgressMap } from '../types/progress';
import type { CategoryContinueSnapshot, StudyContinueSnapshot } from './continueLearning';
import {
  importContinueSnapshots,
  loadCategoryContinue,
  loadStudyContinue,
} from './continueLearning';
import { exportDailyGoalForBackup, importDailyGoalFromBackup } from './dailyGoal';
import { exportPracticeStatsForBackup, importPracticeStatsFromBackup } from './practiceStats';

export const PROGRESS_BACKUP_VERSION = 1 as const;

export type ProgressBackupV1 = {
  version: typeof PROGRESS_BACKUP_VERSION;
  exportedAt: string;
  app: 'interviewpro';
  profile?: { name: string };
  progress: ProgressMap;
  continue?: {
    category: CategoryContinueSnapshot | null;
    study: StudyContinueSnapshot | null;
  };
  practiceStats?: ReturnType<typeof exportPracticeStatsForBackup>;
  dailyGoal?: ReturnType<typeof exportDailyGoalForBackup>;
};

export type ProgressBackupParseResult =
  | { ok: true; data: ProgressBackupV1 }
  | { ok: false; error: string };

function normalizeCard(raw: unknown): ProgressMap[string] | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Partial<ProgressMap[string]>;
  return {
    known: Boolean(p.known),
    favorite: Boolean(p.favorite),
    intervalDays: typeof p.intervalDays === 'number' ? Math.max(0, p.intervalDays) : 0,
    nextReviewAt: typeof p.nextReviewAt === 'number' ? p.nextReviewAt : null,
    lapses: typeof p.lapses === 'number' ? Math.max(0, p.lapses) : 0,
    lastReviewedAt: typeof p.lastReviewedAt === 'number' ? p.lastReviewedAt : null,
    lastGrade:
      p.lastGrade === 'again' || p.lastGrade === 'hard' || p.lastGrade === 'good' || p.lastGrade === 'easy'
        ? p.lastGrade
        : null,
  };
}

function normalizeProgressMap(raw: unknown): ProgressMap {
  if (!raw || typeof raw !== 'object') return {};
  const next: ProgressMap = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof id !== 'string' || !id.trim()) continue;
    const card = normalizeCard(value);
    if (card) next[id] = card;
  }
  return next;
}

export function buildProgressBackup(progress: ProgressMap, profileName: string): ProgressBackupV1 {
  return {
    version: PROGRESS_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    app: 'interviewpro',
    profile: { name: profileName.trim() || 'Ученик' },
    progress,
    continue: {
      category: loadCategoryContinue(),
      study: loadStudyContinue(),
    },
    practiceStats: exportPracticeStatsForBackup(),
    dailyGoal: exportDailyGoalForBackup(),
  };
}

export function serializeProgressBackup(backup: ProgressBackupV1): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}

export function parseProgressBackup(text: string): ProgressBackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Файл не является корректным JSON.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Неверная структура резервной копии.' };
  }
  const root = parsed as Record<string, unknown>;
  if (root.app !== 'interviewpro') {
    return { ok: false, error: 'Это не резервная копия InterviewPro.' };
  }
  if (root.version !== PROGRESS_BACKUP_VERSION) {
    return { ok: false, error: 'Неподдерживаемая версия файла. Обновите приложение.' };
  }
  const progress = normalizeProgressMap(root.progress);
  if (Object.keys(progress).length === 0 && root.progress != null) {
    const rawProgress = root.progress;
    if (typeof rawProgress === 'object' && Object.keys(rawProgress as object).length > 0) {
      return { ok: false, error: 'В файле нет валидных записей прогресса.' };
    }
  }

  let profile: { name: string } | undefined;
  if (root.profile && typeof root.profile === 'object') {
    const name = (root.profile as { name?: unknown }).name;
    if (typeof name === 'string' && name.trim()) {
      profile = { name: name.trim() };
    }
  }

  const data: ProgressBackupV1 = {
    version: PROGRESS_BACKUP_VERSION,
    exportedAt: typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString(),
    app: 'interviewpro',
    profile,
    progress,
  };

  if (root.continue && typeof root.continue === 'object') {
    const cont = root.continue as Record<string, unknown>;
    data.continue = {
      category:
        cont.category && typeof cont.category === 'object'
          ? (cont.category as CategoryContinueSnapshot)
          : null,
      study:
        cont.study && typeof cont.study === 'object'
          ? (cont.study as StudyContinueSnapshot)
          : null,
    };
  }

  return { ok: true, data };
}

export function defaultBackupFilename(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `interviewpro-progress-${yyyy}-${mm}-${dd}.json`;
}

export function downloadProgressBackup(backup: ProgressBackupV1) {
  const json = serializeProgressBackup(backup);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = defaultBackupFilename();
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function applyProgressBackupSideEffects(backup: ProgressBackupV1) {
  importContinueSnapshots(backup.continue);
  importPracticeStatsFromBackup(backup.practiceStats);
  importDailyGoalFromBackup(backup.dailyGoal);
}

/** Пустой прогресс для сравнения при импорте. */
export function isProgressEmpty(map: ProgressMap): boolean {
  return Object.keys(map).length === 0;
}

export function countProgressEntries(map: ProgressMap): number {
  return Object.keys(map).length;
}

export function mergeWouldReplace(current: ProgressMap): boolean {
  return !isProgressEmpty(current);
}