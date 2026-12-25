import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAllContinueLearning,
  type CategoryContinueSnapshot,
  pickHomeContinue,
  type StudyContinueSnapshot,
} from './lib/continueLearning';
import { isKnownAppPath, pathForTab, tabFromPath } from './lib/appHistory';
import { clearPracticeStats } from './lib/practiceStats';
import { applyProgressBackupSideEffects, type ProgressBackupV1 } from './lib/progressBackup';
import { scrollAppToTop } from './lib/scrollAppToTop';
import { useQuestions } from './hooks/useQuestionsCatalog';
import { BackNavigationProvider, useBackNavigation } from './context/BackNavigationContext';
import { BottomNav, type AppTab } from './components/BottomNav';
import { QuestionsGate } from './components/QuestionsGate';
import { AuthProvider } from './context/AuthContext';
import { QuestionsProvider } from './context/QuestionsContext';
import { useProgressCloudSync } from './hooks/useProgressCloudSync';
import { useProgress } from './hooks/useProgress';
import { useProfile } from './hooks/useProfile';
import { CategoriesPage } from './pages/CategoriesPage';
import { HomePage } from './pages/HomePage';
import { LearnedPage } from './pages/LearnedPage';
import { ProfilePage } from './pages/ProfilePage';
import { StudyPage } from './pages/StudyPage';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import { ApiWakeBanner } from './components/ApiWakeBanner';
import { Analytics } from '@vercel/analytics/react';
import type { StudyDeckScope, StudyLaunchConfig } from './types/studyLaunch';
import type { StudyModeId } from './types/progress';

function currentTabFromLocation(): AppTab {
  return tabFromPath(window.location.pathname);
}

function AppShell() {
  const [tab, setTab] = useState<AppTab>(() => currentTabFromLocation());
  const [studyLaunch, setStudyLaunch] = useState<StudyLaunchConfig | null>(null);
  const [studyLaunchResume, setStudyLaunchResume] = useState<StudyContinueSnapshot | null>(null);
  const [studyLaunchId, setStudyLaunchId] = useState(0);
  const [categoryLaunchPath, setCategoryLaunchPath] = useState<CategoryContinueSnapshot | null>(
    null,
  );
  const [categoryLaunchId, setCategoryLaunchId] = useState(0);
  const [continueTick, setContinueTick] = useState(0);
  const questions = useQuestions();
  const { hasLayers } = useBackNavigation();
  const homeContinue = useMemo(
    () => pickHomeContinue(questions),
    [questions, continueTick],
  );
  const { known, favorites, progress, toggleKnown, toggleFavorite, rate, clear, replaceProgress } =
    useProgress();
  const { name, displayName, setName, commitName } = useProfile();

  const navigateTab = useCallback((next: AppTab, mode: 'push' | 'replace' = 'push') => {
    const path = pathForTab(next);
    const samePath = window.location.pathname === path || `${window.location.pathname}/` === path;
    if (!samePath || window.location.search || window.location.hash) {
      const state = { ipApp: true, ipTab: next };
      if (mode === 'replace') window.history.replaceState(state, '', path);
      else window.history.pushState(state, '', path);
    }
    setTab(next);
  }, []);

  const goStudy = useCallback((mode?: StudyModeId) => {
    setStudyLaunchResume(null);
    setStudyLaunch(mode ? { kind: 'mode', mode } : null);
    setStudyLaunchId((id) => id + 1);
    navigateTab('study');
  }, [navigateTab]);

  const goPracticeTopic = useCallback((scope: StudyDeckScope, title: string) => {
    setStudyLaunchResume(null);
    setStudyLaunch({ kind: 'topic', scope, title });
    setStudyLaunchId((id) => id + 1);
    navigateTab('study');
  }, [navigateTab]);

  const goContinueStudy = useCallback((snapshot: StudyContinueSnapshot) => {
    setStudyLaunch(null);
    setStudyLaunchResume(snapshot);
    setStudyLaunchId((id) => id + 1);
    navigateTab('study');
  }, [navigateTab]);

  const goContinueCategory = useCallback((snapshot: CategoryContinueSnapshot) => {
    setCategoryLaunchPath(snapshot);
    setCategoryLaunchId((id) => id + 1);
    navigateTab('categories');
  }, [navigateTab]);

  const clearStudyLaunch = useCallback(() => {
    setStudyLaunch(null);
    setStudyLaunchResume(null);
  }, []);

  const handleClearProgress = useCallback(() => {
    clear();
    clearPracticeStats();
    clearAllContinueLearning();
    setContinueTick((t) => t + 1);
  }, [clear]);

  const handleRestoreBackup = useCallback(
    (backup: ProgressBackupV1) => {
      replaceProgress(backup.progress);
      if (backup.profile?.name) {
        setName(backup.profile.name);
        commitName();
      }
      applyProgressBackupSideEffects(backup);
      setContinueTick((t) => t + 1);
    },
    [commitName, replaceProgress, setName],
  );

  const { syncStatus, syncing, pushNow, pullFromServer } = useProgressCloudSync({
    progress,
    profileName: name,
    onRestoreBackup: handleRestoreBackup,
    setName,
    commitName,
  });

  useEffect(() => {
    const path = pathForTab(currentTabFromLocation());
    if (!isKnownAppPath(window.location.pathname) || window.location.pathname !== path) {
      window.history.replaceState({ ipApp: true, ipTab: currentTabFromLocation() }, '', path);
    } else if (!(window.history.state as { ipApp?: boolean } | null)?.ipApp) {
      window.history.replaceState({ ipApp: true, ipTab: currentTabFromLocation() }, '', path);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      // Overlay layers handle their own Back. If a leftover overlay history
      // entry remains after the layer unmounted, still restore the screen from the URL.
      if (hasLayers()) return;
      setTab(currentTabFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [hasLayers]);

  useEffect(() => {
    scrollAppToTop();
  }, [tab]);

  const onTabChange = useCallback((next: AppTab) => {
    navigateTab(next);
  }, [navigateTab]);

  return (
      <div className="shell">
        <ApiWakeBanner />
        <QuestionsGate onOpenProfile={() => onTabChange('profile')}>
          <div className="app">
            {tab === 'home' ? (
              <HomePage
                displayName={displayName}
                known={known}
                progress={progress}
                continueLearning={homeContinue}
                onContinueStudy={goContinueStudy}
                onContinueCategory={goContinueCategory}
                onGoTab={onTabChange}
                onGoStudy={goStudy}
              />
            ) : null}
            {tab === 'categories' ? (
              <CategoriesPage
                key={categoryLaunchId}
                known={known}
                favorites={favorites}
                onToggleKnown={toggleKnown}
                onToggleFavorite={toggleFavorite}
                initialPath={categoryLaunchPath}
                onInitialPathConsumed={() => setCategoryLaunchPath(null)}
                onPracticeTopic={goPracticeTopic}
              />
            ) : null}
            {tab === 'study' ? (
              <StudyPage
                key={studyLaunchId}
                progress={progress}
                favorites={favorites}
                onRate={rate}
                onToggleKnown={toggleKnown}
                onToggleFavorite={toggleFavorite}
                initialLaunch={studyLaunch}
                initialResume={studyLaunchResume}
                onInitialLaunchConsumed={clearStudyLaunch}
                onInitialResumeConsumed={clearStudyLaunch}
              />
            ) : null}
            {tab === 'learned' ? (
              <LearnedPage
                known={known}
                favorites={favorites}
                onToggleKnown={toggleKnown}
                onToggleFavorite={toggleFavorite}
              />
            ) : null}
            {tab === 'profile' ? (
              <ProfilePage
                name={name}
                displayName={displayName}
                progress={progress}
                onNameChange={setName}
                onNameCommit={commitName}
                known={known}
                onClear={handleClearProgress}
                onRestoreBackup={handleRestoreBackup}
                accountSync={{
                  syncStatus,
                  syncing,
                  onPushNow: () => void pushNow(),
                  onPullFromServer: () => void pullFromServer(),
                }}
                onRepeatMistakes={() => goStudy('mistakes')}
              />
            ) : null}
          </div>
        </QuestionsGate>
        <BottomNav active={tab} onChange={onTabChange} />
        <PwaUpdatePrompt />
        <Analytics />
      </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QuestionsProvider>
        <BackNavigationProvider>
          <AppShell />
        </BackNavigationProvider>
      </QuestionsProvider>
    </AuthProvider>
  );
}
