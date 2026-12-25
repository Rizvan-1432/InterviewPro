import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAllContinueLearning,
  type CategoryContinueSnapshot,
  pickHomeContinue,
  type StudyContinueSnapshot,
} from './lib/continueLearning';
import { clearPracticeStats } from './lib/practiceStats';
import { applyProgressBackupSideEffects, type ProgressBackupV1 } from './lib/progressBackup';
import { scrollAppToTop } from './lib/scrollAppToTop';
import { useQuestions } from './hooks/useQuestionsCatalog';
import { BackNavigationProvider, useBackLayer } from './context/BackNavigationContext';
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
import type { StudyDeckScope, StudyLaunchConfig } from './types/studyLaunch';
import type { StudyModeId } from './types/progress';

function AppShell() {
  const [tab, setTab] = useState<AppTab>('home');
  const [studyLaunch, setStudyLaunch] = useState<StudyLaunchConfig | null>(null);
  const [studyLaunchResume, setStudyLaunchResume] = useState<StudyContinueSnapshot | null>(null);
  const [studyLaunchId, setStudyLaunchId] = useState(0);
  const [categoryLaunchPath, setCategoryLaunchPath] = useState<CategoryContinueSnapshot | null>(
    null,
  );
  const [categoryLaunchId, setCategoryLaunchId] = useState(0);
  const [continueTick, setContinueTick] = useState(0);
  const questions = useQuestions();
  const homeContinue = useMemo(
    () => pickHomeContinue(questions),
    [questions, continueTick],
  );
  const { known, favorites, progress, toggleKnown, toggleFavorite, rate, clear, replaceProgress } =
    useProgress();
  const { name, displayName, setName, commitName } = useProfile();

  const goHome = useCallback(() => setTab('home'), []);
  useBackLayer(tab !== 'home', goHome);

  const goStudy = useCallback((mode?: StudyModeId) => {
    setStudyLaunchResume(null);
    setStudyLaunch(mode ? { kind: 'mode', mode } : null);
    setStudyLaunchId((id) => id + 1);
    setTab('study');
  }, []);

  const goPracticeTopic = useCallback((scope: StudyDeckScope, title: string) => {
    setStudyLaunchResume(null);
    setStudyLaunch({ kind: 'topic', scope, title });
    setStudyLaunchId((id) => id + 1);
    setTab('study');
  }, []);

  const goContinueStudy = useCallback((snapshot: StudyContinueSnapshot) => {
    setStudyLaunch(null);
    setStudyLaunchResume(snapshot);
    setStudyLaunchId((id) => id + 1);
    setTab('study');
  }, []);

  const goContinueCategory = useCallback((snapshot: CategoryContinueSnapshot) => {
    setCategoryLaunchPath(snapshot);
    setCategoryLaunchId((id) => id + 1);
    setTab('categories');
  }, []);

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
    scrollAppToTop();
  }, [tab]);

  const onTabChange = useCallback((next: AppTab) => {
    setTab(next);
  }, []);

  return (
      <div className="shell">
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
              />
            ) : null}
          </div>
        </QuestionsGate>
        <BottomNav active={tab} onChange={onTabChange} />
        <PwaUpdatePrompt />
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
