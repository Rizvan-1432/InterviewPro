import { useEffect, useMemo, useState } from 'react';
import { useScrollToTop } from '../lib/scrollAppToTop';
import { ExamSession } from '../components/study/ExamSession';
import { StudyCardSession } from '../components/study/StudyCardSession';
import { StudyModeHub } from '../components/study/StudyModeHub';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import type { ProgressMap, ReviewGrade, StudyModeId } from '../types/progress';
import type { Question } from '../types';
import {
  buildStudyDeck,
  computeWeakTopics,
  countDue,
  countFavorites,
} from '../utils/studyDeck';

type StudyPageProps = {
  progress: ProgressMap;
  favorites: Set<string>;
  onRate: (id: string, grade: ReviewGrade) => void;
  onToggleFavorite: (id: string) => void;
  initialMode?: StudyModeId | null;
  onInitialModeConsumed?: () => void;
};

function createSession(mode: StudyModeId, questions: Question[], progress: ProgressMap, examSize: number) {
  return {
    mode,
    deck: buildStudyDeck(questions, progress, mode, { examSize }),
  };
}

export function StudyPage({
  progress,
  favorites,
  onRate,
  onToggleFavorite,
  initialMode = null,
  onInitialModeConsumed,
}: StudyPageProps) {
  const questions = useQuestions();
  const [examSize, setExamSize] = useState(10);
  const [timerOn, setTimerOn] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [session, setSession] = useState<{ mode: StudyModeId; deck: Question[] } | null>(() =>
    initialMode ? createSession(initialMode, questions, progress, 10) : null,
  );
  const [sessionKey, setSessionKey] = useState(0);

  const weakTopics = useMemo(() => computeWeakTopics(questions, progress, 3), [questions, progress]);

  useScrollToTop([session?.mode ?? 'hub', sessionKey]);

  const counts = useMemo(() => {
    const learned = questions.filter((q) => Boolean(progress[q.id]?.known)).length;
    const unlearned = questions.length - learned;
    const weakPool = buildStudyDeck(questions, progress, 'weak').length;
    return {
      unlearned,
      learned,
      due: countDue(questions, progress),
      favorites: countFavorites(progress),
      weak: weakPool,
      total: questions.length,
    };
  }, [questions, progress]);

  useEffect(() => {
    if (!initialMode) return;
    onInitialModeConsumed?.();
  }, [initialMode, onInitialModeConsumed]);

  function start(next: StudyModeId) {
    setSession(createSession(next, questions, progress, examSize));
    setSessionKey((k) => k + 1);
  }

  function exit() {
    setSession(null);
  }

  const mode = session?.mode ?? null;

  return (
    <Screen>
      {!session ? (
        <>
          <PageHeader
            eyebrow="Практика"
            title="Режимы тренировки"
            lede="Выберите колоду: случайные, повтор по интервалам, слабые темы, экзамен или ответ своими словами."
          />
          <StudyModeHub
            counts={counts}
            weakTopics={weakTopics}
            timerOn={timerOn}
            timerSeconds={timerSeconds}
            examSize={examSize}
            onTimerOnChange={setTimerOn}
            onTimerSecondsChange={setTimerSeconds}
            onExamSizeChange={setExamSize}
            onStart={start}
          />
        </>
      ) : mode === 'exam' ? (
        <ExamSession
          key={sessionKey}
          deck={session.deck}
          timerOn={timerOn}
          timerSeconds={timerSeconds}
          onRate={onRate}
          onExit={exit}
        />
      ) : (
        <StudyCardSession
          key={sessionKey}
          mode={session.mode}
          deck={session.deck}
          favorites={favorites}
          timerOn={timerOn}
          timerSeconds={timerSeconds}
          writeMode={session.mode === 'write'}
          onRate={onRate}
          onToggleFavorite={onToggleFavorite}
          onExit={exit}
        />
      )}
    </Screen>
  );
}
