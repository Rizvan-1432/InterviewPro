import { useState } from 'react';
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

export default function App() {
  const [tab, setTab] = useState<AppTab>('home');
  const { known, toggle, clear } = useKnown();
  const { name, displayName, setName, commitName } = useProfile();

  return (
    <QuestionsProvider>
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
      </div>
    </QuestionsProvider>
  );
}