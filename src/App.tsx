import { useCallback, useState } from 'react';
import { BackNavigationProvider, useBackLayer } from './context/BackNavigationContext';
import { BottomNav, type AppTab } from './components/BottomNav';
import { QuestionsGate } from './components/QuestionsGate';
import { QuestionsProvider } from './context/QuestionsContext';
import { useKnown } from './hooks/useKnown';
import { useProfile } from './hooks/useProfile';
import { CategoriesPage } from './pages/CategoriesPage';
import { HomePage } from './pages/HomePage';
import { LearnedPage } from './pages/LearnedPage';
import { ProfilePage } from './pages/ProfilePage';
import { StudyPage } from './pages/StudyPage';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';

function AppShell() {
  const [tab, setTab] = useState<AppTab>('home');
  const { known, toggle, clear } = useKnown();
  const { name, displayName, setName, commitName } = useProfile();

  const goHome = useCallback(() => setTab('home'), []);
  useBackLayer(tab !== 'home', goHome);

  return (
      <div className="shell">
        <QuestionsGate>
          <div className="app">
            {tab === 'home' ? <HomePage displayName={displayName} known={known} onGoTab={setTab} /> : null}
            {tab === 'categories' ? (
              <CategoriesPage known={known} onToggleKnown={toggle} />
            ) : null}
            {tab === 'study' ? <StudyPage known={known} onToggleKnown={toggle} /> : null}
            {tab === 'learned' ? <LearnedPage known={known} onToggleKnown={toggle} /> : null}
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
        <BottomNav active={tab} onChange={setTab} />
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