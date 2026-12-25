import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchRemoteProgress, pushRemoteProgress } from '../lib/authApi';
import {
  backupTimestamp,
  buildBackupForUpload,
  coerceRemoteBackup,
  countBackupEntries,
  decideReconcile,
  describeReconcile,
  saveSyncMeta,
} from '../lib/progressCloudSync';
import type { ProgressBackupV1 } from '../lib/progressBackup';
import type { ProgressMap } from '../types/progress';
import { ruCount } from '../utils/ruPlural';

type UseProgressCloudSyncArgs = {
  progress: ProgressMap;
  profileName: string;
  onRestoreBackup: (backup: ProgressBackupV1) => void;
  setName: (name: string) => void;
  commitName: () => void;
};

export function useProgressCloudSync({
  progress,
  profileName,
  onRestoreBackup,
  setName,
  commitName,
}: UseProgressCloudSyncArgs) {
  const { user, logout } = useAuth();
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const debounceRef = useRef<number | null>(null);
  const skipPushRef = useRef(false);

  const pushNow = useCallback(async () => {
    if (!user) return;
    setSyncing(true);
    setSyncStatus(null);
    try {
      const backup = buildBackupForUpload(progress, profileName);
      const res = await pushRemoteProgress(backup);
      saveSyncMeta(backup.exportedAt, res.updatedAt);
      setSyncStatus(
        `Сохранено на сервере · ${ruCount(countBackupEntries(backup), 'запись', 'записи', 'записей')}`,
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Ошибка синхронизации';
      if (msg.includes('401') || msg.includes('авториза') || msg.includes('Сессия')) {
        logout();
      }
      setSyncStatus(msg);
    } finally {
      setSyncing(false);
    }
  }, [logout, profileName, progress, user]);

  const reconcileAfterAuth = useCallback(async () => {
    if (!user) return;
    setSyncing(true);
    setSyncStatus('Синхронизация…');
    try {
      const localBackup = buildBackupForUpload(progress, profileName);
      const remote = await fetchRemoteProgress();
      const remoteBackup = coerceRemoteBackup(remote.payload);
      const decision = decideReconcile(localBackup, {
        payload: remoteBackup,
        updatedAt: remote.updatedAt,
      });

      if (decision === 'pull' && remoteBackup) {
        skipPushRef.current = true;
        onRestoreBackup(remoteBackup);
        if (remoteBackup.profile?.name) {
          setName(remoteBackup.profile.name);
          commitName();
        }
        saveSyncMeta(remoteBackup.exportedAt, remote.updatedAt);
        setSyncStatus(describeReconcile('pull', countBackupEntries(remoteBackup)));
        return;
      }

      if (decision === 'push') {
        const res = await pushRemoteProgress(localBackup);
        saveSyncMeta(localBackup.exportedAt, res.updatedAt);
        setSyncStatus(describeReconcile('push', countBackupEntries(localBackup)));
        return;
      }

      if (remote.updatedAt && remoteBackup) {
        saveSyncMeta(remoteBackup.exportedAt, remote.updatedAt);
      }
      setSyncStatus(describeReconcile('skip', countBackupEntries(localBackup)));
    } catch (e) {
      setSyncStatus(e instanceof Error ? e.message : 'Не удалось синхронизировать');
    } finally {
      setSyncing(false);
    }
  }, [commitName, onRestoreBackup, profileName, progress, setName, user]);

  const lastUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!user) {
      lastUserIdRef.current = null;
      return;
    }
    if (lastUserIdRef.current === user.id) return;
    lastUserIdRef.current = user.id;
    void reconcileAfterAuth();
  }, [reconcileAfterAuth, user]);

  useEffect(() => {
    if (!user) return;
    if (skipPushRef.current) {
      skipPushRef.current = false;
      return;
    }
    if (debounceRef.current != null) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      void pushNow();
    }, 2500);
    return () => {
      if (debounceRef.current != null) window.clearTimeout(debounceRef.current);
    };
  }, [progress, profileName, pushNow, user]);

  const pullFromServer = useCallback(async () => {
    if (!user) return;
    setSyncing(true);
    setSyncStatus(null);
    try {
      const remote = await fetchRemoteProgress();
      const remoteBackup = coerceRemoteBackup(remote.payload);
      if (!remoteBackup) {
        setSyncStatus('На сервере пока нет резервной копии.');
        return;
      }
      skipPushRef.current = true;
      onRestoreBackup(remoteBackup);
      if (remoteBackup.profile?.name) {
        setName(remoteBackup.profile.name);
        commitName();
      }
      saveSyncMeta(remoteBackup.exportedAt, remote.updatedAt);
      setSyncStatus(
        `Загружено с сервера: ${ruCount(countBackupEntries(remoteBackup), 'запись', 'записи', 'записей')} (${backupTimestamp(remoteBackup) ? new Date(remoteBackup.exportedAt).toLocaleString('ru-RU') : ''})`,
      );
    } catch (e) {
      setSyncStatus(e instanceof Error ? e.message : 'Ошибка загрузки');
    } finally {
      setSyncing(false);
    }
  }, [commitName, onRestoreBackup, setName, user]);

  return { syncStatus, syncing, pushNow, pullFromServer };
}