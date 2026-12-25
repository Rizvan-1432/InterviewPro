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
import { useBackLayer, useBackNavigation } from '../context/BackNavigationContext';
import {
  EXAM_SIZE_OPTIONS,
  type ExamDifficultyFilter,
  type ExamSizeOption,
} from '../types/exam';
import type { StudyLaunchConfig } from '../types/studyLaunch';
import type { ProgressMap, ReviewGrade, StudyModeId } from '../types/progress';
import type { Question } from '../types';
import {
  buildStudyDeck,
  buildTopicPracticeDeck,
  computeWeakTopics,
  countDue,
  countExamPool,
  countFavorites,
} from '../utils/studyDeck';
import { collectWeakQuestionIds } from '../lib/categoryPerformance';

type StudySession = {
  mode: StudyModeId;
  deck: Question[];
  sessionTitle?: string;
};

type StudyPageProps = {
  progress: ProgressMap;
  favorites: Set<string>;
  onRate: (id: string, grade: ReviewGrade) => void;
  onToggleKnown: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  initialLaunch?: StudyLaunchConfig | null;
  onInitialLaunchConsumed?: () => void;
  initialResume?: StudyContinueSnapshot | null;
  onInitialResumeConsumed?: () => void;
};

type DeckBuildOptions = {
  writeSize: number;
  examSize: ExamSizeOption;
  examDifficulty: ExamDifficultyFilter;
};

function createSession(
  mode: StudyModeId,
  questions: Question[],
  progress: ProgressMap,
  opts: DeckBuildOptions,
): StudySession {
  const examSize =
    mode === 'write' || mode === 'oral'
      ? opts.writeSize
      : mode === 'exam'
        ? opts.examSize
        : opts.examSize;
  return {
    mode,
    deck: buildStudyDeck(questions, progress, mode, {
      examSize,
      examDifficulty: mode === 'exam' ? opts.examDifficulty : undefined,
    }),
  };
}

function createSessionFromLaunch(
  launch: StudyLaunchConfig,
  questions: Question[],
  progress: ProgressMap,
  opts: DeckBuildOptions,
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
  return createSession(launch.mode, questions, progress, opts);
}

export function StudyPage({
  progress,
  favorites,
  onRate,
  onToggleKnown,
  onToggleFavorite,
  initialLaunch = null,
  onInitialLaunchConsumed,
  initialResume = null,
  onInitialResumeConsumed,
}: StudyPageProps) {
  const questions = useQuestions();
  const { dismissTop } = useBackNavigation();
  const [writeSize, setWriteSize] = useState(10);
  const [examSize, setExamSize] = useState<ExamSizeOption>(10);
  const [examDifficulty, setExamDifficulty] = useState<ExamDifficultyFilter>('all');
  const [examWholeTimerOn, setExamWholeTimerOn] = useState(false);
  const [examWholeMinutes, setExamWholeMinutes] = useState(10);
  const [examQuestionSeconds, setExamQuestionSeconds] = useState(0);
  const [oralPrepSeconds, setOralPrepSeconds] = useState(120);
  const [timerOn, setTimerOn] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const deckOpts = useMemo(
    () => ({ writeSize, examSize, examDifficulty }),
    [examDifficulty, examSize, writeSize],
  );
  const known = useMemo(() => {
    const set = new Set<string>();
    for (const [id, card] of Object.entries(progress)) {
      if (card.known) set.add(id);
    }
    return set;
  }, [progress]);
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
      mistakes: collectWeakQuestionIds(questions, progress).length,
      total: questions.length,
    };
  }, [questions, progress]);

  const examPool = useMemo(
    () => countExamPool(questions, progress, examDifficulty),
    [examDifficulty, progress, questions],
  );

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
      const resumedSize = EXAM_SIZE_OPTIONS.includes(initialResume.examSize as ExamSizeOption)
        ? (initialResume.examSize as ExamSizeOption)
        : 10;
      const resumePayload = {
        resumedSize,
        timerOn: initialResume.timerOn,
        timerSeconds: initialResume.timerSeconds,
        mode: initialResume.mode,
        deck: resolved.deck,
        cardIndex: resolved.cardIndex,
        examResults: resolved.examResults,
      };
      queueMicrotask(() => {
        setExamSize(resumePayload.resumedSize);
        setTimerOn(resumePayload.timerOn);
        setTimerSeconds(resumePayload.timerSeconds);
        setSession({ mode: resumePayload.mode, deck: resumePayload.deck });
        setCardIndex(resumePayload.cardIndex);
        setExamResults(resumePayload.examResults);
        setSessionKey((k) => k + 1);
        onInitialResumeConsumed?.();
      });
      return;
    }

    if (initialLaunch) {
      if (initialLaunch.kind === 'topic' && questions.length === 0) return;
      launchHandled.current = true;
      clearStudyContinue();
      const next = createSessionFromLaunch(initialLaunch, questions, progress, deckOpts);
      queueMicrotask(() => {
        setSession(next);
        setCardIndex(0);
        setExamResults([]);
        setSessionKey((k) => k + 1);
        onInitialLaunchConsumed?.();
      });
    }
  }, [
    deckOpts,
    initialLaunch,
    initialResume,
    onInitialLaunchConsumed,
    onInitialResumeConsumed,
    progress,
    questions,
  ]);

  function start(next: StudyModeId) {
    clearStudyContinue();
    const nextSession = createSession(next, questions, progress, deckOpts);
    setSession(nextSession);
    setCardIndex(0);
    setExamResults([]);
    setSessionKey((k) => k + 1);
    persistStudyProgress(nextSession, 0, []);
  }

  const exit = useCallback(() => {
    setSession(null);
  }, []);

  const exitFromUi = useCallback(() => {
    setSession(null);
    dismissTop();
  }, [dismissTop]);

  useBackLayer(Boolean(session), exit);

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
            writeSize={writeSize}
            examSize={examSize}
            examDifficulty={examDifficulty}
            examWholeTimerOn={examWholeTimerOn}
            examWholeMinutes={examWholeMinutes}
            examQuestionSeconds={examQuestionSeconds}
            examPool={examPool}
            oralPrepSeconds={oralPrepSeconds}
            onOralPrepSecondsChange={setOralPrepSeconds}
            onTimerOnChange={setTimerOn}
            onTimerSecondsChange={setTimerSeconds}
            onWriteSizeChange={setWriteSize}
            onExamSizeChange={setExamSize}
            onExamDifficultyChange={setExamDifficulty}
            onExamWholeTimerOnChange={setExamWholeTimerOn}
            onExamWholeMinutesChange={setExamWholeMinutes}
            onExamQuestionSecondsChange={setExamQuestionSeconds}
            onStart={start}
          />
        </>
      ) : mode === 'exam' ? (
        <ExamSession
          key={sessionKey}
          deck={session.deck}
          timerOn={examQuestionSeconds > 0 && !examWholeTimerOn}
          timerSeconds={examQuestionSeconds || timerSeconds}
          wholeExamTimerOn={examWholeTimerOn}
          wholeExamMinutes={examWholeMinutes}
          known={known}
          favorites={favorites}
          onToggleKnown={onToggleKnown}
          onToggleFavorite={onToggleFavorite}
          onRate={onRate}
          onExit={exitFromUi}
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
          oralMode={session.mode === 'oral'}
          oralPrepSeconds={oralPrepSeconds}
          sessionTitle={session.sessionTitle}
          onRate={onRate}
          onToggleFavorite={onToggleFavorite}
          onExit={exitFromUi}
          initialIndex={cardIndex}
          onCardIndexChange={handleCardIndexChange}
          onSessionComplete={handleSessionComplete}
        />
      )}
    </Screen>
  );
}