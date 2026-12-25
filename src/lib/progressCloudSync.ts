import {
  buildProgressBackup,
  countProgressEntries,
  isProgressEmpty,
  parseProgressBackup,
  type ProgressBackupV1,
} from './progressBackup';
import { ruCount } from '../utils/ruPlural';

const SYNC_META_KEY = 'it-interview.progress-sync-meta';

type SyncMeta = {
  exportedAt: string;
  updatedAt: string | null;
};

export function loadSyncMeta(): SyncMeta | null {
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SyncMeta;
    if (typeof data.exportedAt !== 'string') return null;
    return data;
  } catch {
    return null;
  }
}

export function saveSyncMeta(exportedAt: string, serverUpdatedAt: string | null) {
  const meta: SyncMeta = { exportedAt, updatedAt: serverUpdatedAt };
  localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
}

export function backupTimestamp(backup: ProgressBackupV1): number {
  const t = Date.parse(backup.exportedAt);
  return Number.isFinite(t) ? t : 0;
}

export function serverTimestamp(updatedAt: string | null): number {
  if (!updatedAt) return 0;
  const t = Date.parse(updatedAt);
  return Number.isFinite(t) ? t : 0;
}

export type ReconcileDecision = 'pull' | 'push' | 'skip';

/** Выбор источника правды при входе (по метке exportedAt и времени сервера). */
export function decideReconcile(
  localBackup: ProgressBackupV1,
  remote: { payload: ProgressBackupV1 | null; updatedAt: string | null },
): ReconcileDecision {
  const localHas = !isProgressEmpty(localBackup.progress);
  const remoteParsed =
    remote.payload != null
      ? parseProgressBackup(JSON.stringify(remote.payload))
      : { ok: false as const, error: '' };
  const remoteHas =
    remoteParsed.ok && !isProgressEmpty(remoteParsed.data.progress);

  if (!localHas && !remoteHas) return 'skip';
  if (!localHas && remoteHas) return 'pull';
  if (localHas && !remoteHas) return 'push';

  const localTs = Math.max(backupTimestamp(localBackup), serverTimestamp(loadSyncMeta()?.updatedAt ?? null));
  const remoteTs = Math.max(
    remoteParsed.ok ? backupTimestamp(remoteParsed.data) : 0,
    serverTimestamp(remote.updatedAt),
  );

  if (remoteTs > localTs) return 'pull';
  if (localTs > remoteTs) return 'push';
  return 'skip';
}

export function coerceRemoteBackup(payload: unknown): ProgressBackupV1 | null {
  if (!payload || typeof payload !== 'object') return null;
  const parsed = parseProgressBackup(JSON.stringify(payload));
  if (!parsed.ok) return null;
  return parsed.data;
}

export function describeReconcile(decision: ReconcileDecision, entries: number): string {
  switch (decision) {
    case 'pull':
      return 'Загружен более свежий прогресс с сервера.';
    case 'push':
      return `Отправлено на сервер: ${ruCount(entries, 'запись', 'записи', 'записей')} прогресса.`;
    default:
      return 'Локальный и облачный прогресс совпадают.';
  }
}

export function buildBackupForUpload(
  progress: ProgressBackupV1['progress'],
  profileName: string,
): ProgressBackupV1 {
  return {
    ...buildProgressBackup(progress, profileName),
    exportedAt: new Date().toISOString(),
  };
}

export function countBackupEntries(backup: ProgressBackupV1): number {
  return countProgressEntries(backup.progress);
}