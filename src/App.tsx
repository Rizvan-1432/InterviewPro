import { useCallback, useEffect, useState } from 'react';
import { scrollAppToTop } from './lib/scrollAppToTop';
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
  const [studyLaunchId, setStudyLaunchId] = useState(0);
  const { known, favorites, progress, toggleKnown, toggleFavorite, rate, clear } = useProgress();
  const { name, displayName, setName, commitName } = useProfile();

  const goHome = useCallback(() => setTab('home'), []);
  useBackLayer(tab !== 'home', goHome);

  const goStudy = useCallback((mode?: StudyModeId) => {
    setStudyLaunchMode(mode ?? null);
    setStudyLaunchId((id) => id + 1);
    setTab('study');
  }, []);

  const clearStudyLaunch = useCallback(() => setStudyLaunchMode(null), []);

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
                onGoTab={onTabChange}
                onGoStudy={goStudy}
              />
            ) : null}
            {tab === 'categories' ? (
              <CategoriesPage
                known={known}
                favorites={favorites}
                onToggleKnown={toggleKnown}
                onToggleFavorite={toggleFavorite}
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
                onInitialModeConsumed={clearStudyLaunch}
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
                onClear={clear}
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
