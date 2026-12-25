import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useScrollToTop } from '../lib/scrollAppToTop';
import {
  clearStudyContinue,
  resolveStudyResume,
  saveStudyContinue,
  type StudyContinueSnapshot,
  type StudyExamResultSnapshot,
} from '../lib/continueLearning';
import { ExamSession } from '../components/study/ExamSession';
import { StudyCardSession } from '../components/study/StudyCardSession';
import { StudyModeHub } from '../components/study/StudyModeHub';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import type { StudyLaunchConfig } from '../types/studyLaunch';
import type { ProgressMap, ReviewGrade, StudyModeId } from '../types/progress';
import type { Question } from '../types';
import {
  buildStudyDeck,
  buildTopicPracticeDeck,
  computeWeakTopics,
  countDue,
  countFavorites,
} from '../utils/studyDeck';

type StudySession = {
  mode: StudyModeId;
  deck: Question[];
  sessionTitle?: string;
};

type StudyPageProps = {
  progress: ProgressMap;
  favorites: Set<string>;
  onRate: (id: string, grade: ReviewGrade) => void;
  onToggleFavorite: (id: string) => void;
  initialLaunch?: StudyLaunchConfig | null;
  onInitialLaunchConsumed?: () => void;
  initialResume?: StudyContinueSnapshot | null;
  onInitialResumeConsumed?: () => void;
};

function createSession(
  mode: StudyModeId,
  questions: Question[],
  progress: ProgressMap,
  examSize: number,
): StudySession {
  return {
    mode,
    deck: buildStudyDeck(questions, progress, mode, { examSize }),
  };
}

function createSessionFromLaunch(
  launch: StudyLaunchConfig,
  questions: Question[],
  progress: ProgressMap,
  examSize: number,
): StudySession {
  if (launch.kind === 'topic') {
    const deck = buildTopicPracticeDeck(questions, progress, launch.scope);
    const unlearnedLeft = deck.some((q) => !progress[q.id]?.known);
    return {
      mode: unlearnedLeft ? 'unlearned' : 'random',
      deck,
      sessionTitle: launch.title,
    };
  }
  return createSession(launch.mode, questions, progress, examSize);
}

export function StudyPage({
  progress,
  favorites,
  onRate,
  onToggleFavorite,
  initialLaunch = null,
  onInitialLaunchConsumed,
  initialResume = null,
  onInitialResumeConsumed,
}: StudyPageProps) {
  const questions = useQuestions();
  const [examSize, setExamSize] = useState(10);
  const [timerOn, setTimerOn] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [session, setSession] = useState<StudySession | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [examResults, setExamResults] = useState<StudyExamResultSnapshot[]>([]);
  const launchHandled = useRef(false);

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

  const persistStudyProgress = useCallback(
    (
      active: { mode: StudyModeId; deck: Question[] },
      index: number,
      results: StudyExamResultSnapshot[] = [],
    ) => {
      saveStudyContinue({
        mode: active.mode,
        questionIds: active.deck.map((q) => q.id),
        cardIndex: index,
        examSize,
        timerOn,
        timerSeconds,
        examResults: active.mode === 'exam' ? results : undefined,
      });
    },
    [examSize, timerOn, timerSeconds],
  );

  useEffect(() => {
    if (launchHandled.current) return;
    if (!initialResume && !initialLaunch) return;

    if (initialResume) {
      const resolved = resolveStudyResume(initialResume, questions);
      if (!resolved) {
        if (questions.length === 0) return;
        launchHandled.current = true;
        onInitialResumeConsumed?.();
        return;
      }
      launchHandled.current = true;
      setExamSize(initialResume.examSize);
      setTimerOn(initialResume.timerOn);
      setTimerSeconds(initialResume.timerSeconds);
      setSession({ mode: initialResume.mode, deck: resolved.deck });
      setCardIndex(resolved.cardIndex);
      setExamResults(resolved.examResults);
      setSessionKey((k) => k + 1);
      onInitialResumeConsumed?.();
      return;
    }

    if (initialLaunch) {
      if (initialLaunch.kind === 'topic' && questions.length === 0) return;
      launchHandled.current = true;
      clearStudyContinue();
      const next = createSessionFromLaunch(initialLaunch, questions, progress, examSize);
      setSession(next);
      setCardIndex(0);
      setExamResults([]);
      setSessionKey((k) => k + 1);
      onInitialLaunchConsumed?.();
    }
  }, [
    examSize,
    initialLaunch,
    initialResume,
    onInitialLaunchConsumed,
    onInitialResumeConsumed,
    progress,
    questions,
  ]);

  function start(next: StudyModeId) {
    clearStudyContinue();
    const nextSession = createSession(next, questions, progress, examSize);
    setSession(nextSession);
    setCardIndex(0);
    setExamResults([]);
    setSessionKey((k) => k + 1);
    persistStudyProgress(nextSession, 0, []);
  }

  function exit() {
    setSession(null);
  }

  const handleSessionComplete = useCallback(() => {
    clearStudyContinue();
  }, []);

  const handleCardIndexChange = useCallback(
    (index: number) => {
      setCardIndex(index);
      if (session) persistStudyProgress(session, index);
    },
    [persistStudyProgress, session],
  );

  const handleExamProgress = useCallback(
    (index: number, results: StudyExamResultSnapshot[]) => {
      setCardIndex(index);
      setExamResults(results);
      if (session) persistStudyProgress(session, index, results);
    },
    [persistStudyProgress, session],
  );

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
          initialIndex={cardIndex}
          initialResults={examResults}
          onCardIndexChange={handleExamProgress}
          onSessionComplete={handleSessionComplete}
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
          sessionTitle={session.sessionTitle}
          onRate={onRate}
          onToggleFavorite={onToggleFavorite}
          onExit={exit}
          initialIndex={cardIndex}
          onCardIndexChange={handleCardIndexChange}
          onSessionComplete={handleSessionComplete}
        />
      )}
    </Screen>
  );
}