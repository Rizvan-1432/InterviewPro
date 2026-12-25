import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAllContinueLearning,
  type CategoryContinueSnapshot,
  pickHomeContinue,
  type StudyContinueSnapshot,
} from './lib/continueLearning';
import { scrollAppToTop } from './lib/scrollAppToTop';
import { useQuestions } from './hooks/useQuestionsCatalog';
import { BackNavigationProvider, useBackLayer } from './context/BackNavigationContext';
import { BottomNav, type AppTab } from './components/BottomNav';
import { QuestionsGate } from './components/QuestionsGate';
import { QuestionsProvider } from './context/QuestionsContext';
import { useProgress } from './hooks/useProgress';
import { useProfile } from './hooks/useProfile';
import { CategoriesPage } from './pages/CategoriesPage';
import { HomePage } from './pages/HomePage';
import { LearnedPage } from './pages/LearnedPage';
import { ProfilePage } from './pages/ProfilePage';
import { StudyPage } from './pages/StudyPage';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import type { StudyModeId } from './types/progress';

function AppShell() {
  const [tab, setTab] = useState<AppTab>('home');
  const [studyLaunchMode, setStudyLaunchMode] = useState<StudyModeId | null>(null);
  const [studyLaunchResume, setStudyLaunchResume] = useState<StudyContinueSnapshot | null>(null);
  const [studyLaunchId, setStudyLaunchId] = useState(0);
  const [categoryLaunchPath, setCategoryLaunchPath] = useState<CategoryContinueSnapshot | null>(
    null,
  );
  const [categoryLaunchId, setCategoryLaunchId] = useState(0);
  const questions = useQuestions();
  const homeContinue = useMemo(() => pickHomeContinue(questions), [questions]);
  const { known, favorites, progress, toggleKnown, toggleFavorite, rate, clear } = useProgress();
  const { name, displayName, setName, commitName } = useProfile();

  const goHome = useCallback(() => setTab('home'), []);
  useBackLayer(tab !== 'home', goHome);

  const goStudy = useCallback((mode?: StudyModeId) => {
    setStudyLaunchResume(null);
    setStudyLaunchMode(mode ?? null);
    setStudyLaunchId((id) => id + 1);
    setTab('study');
  }, []);

  const goContinueStudy = useCallback((snapshot: StudyContinueSnapshot) => {
    setStudyLaunchMode(null);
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
    setStudyLaunchMode(null);
    setStudyLaunchResume(null);
  }, []);

  const handleClearProgress = useCallback(() => {
    clear();
    clearAllContinueLearning();
  }, [clear]);

  useEffect(() => {
    scrollAppToTop();
  }, [tab]);

  const onTabChange = useCallback((next: AppTab) => {
    setTab(next);
  }, []);

  return (
      <div className="shell">
        <QuestionsGate>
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
              />
            ) : null}
            {tab === 'study' ? (
              <StudyPage
                key={studyLaunchId}
                progress={progress}
                favorites={favorites}
                onRate={rate}
                onToggleFavorite={toggleFavorite}
                initialMode={studyLaunchMode}
                initialResume={studyLaunchResume}
                onInitialModeConsumed={clearStudyLaunch}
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
                onNameChange={setName}
                onNameCommit={commitName}
                known={known}
                onClear={handleClearProgress}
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
    <QuestionsProvider>
      <BackNavigationProvider>
        <AppShell />
      </BackNavigationProvider>
    </QuestionsProvider>
  );
}
