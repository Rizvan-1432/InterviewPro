import { categoryIdsOrdered } from '../constants/categories';
import { subcategoriesFor, subcategoryLabel } from '../constants/categorySubcategories';
import { FRAMEWORK_LABELS } from '../constants/frameworkSubcategories';
import type { Question } from '../types';
import { CATEGORY_LABELS, type CategoryId } from '../types';
import type { FrameworkId } from '../constants/frameworkSubcategories';
import type { ReviewGrade, StudyModeId } from '../types/progress';

const CATEGORY_KEY = 'it-interview.continue.category';
const STUDY_KEY = 'it-interview.continue.study';

export type CategoryContinueSnapshot = {
  category: Exclude<CategoryId, 'all'>;
  subcategory: string | null;
  framework: FrameworkId | null;
  updatedAt: number;
};

export type StudyExamResultSnapshot = {
  id: string;
  title: string;
  grade: ReviewGrade;
  correct: boolean;
};

export type StudyContinueSnapshot = {
  mode: StudyModeId;
  questionIds: string[];
  cardIndex: number;
  examSize: number;
  timerOn: boolean;
  timerSeconds: number;
  examResults?: StudyExamResultSnapshot[];
  updatedAt: number;
};

export type HomeContinue =
  | {
      kind: 'study';
      snapshot: StudyContinueSnapshot;
      title: string;
      subtitle: string;
    }
  | {
      kind: 'category';
      snapshot: CategoryContinueSnapshot;
      title: string;
      subtitle: string;
    };

const STUDY_MODE_LABELS: Record<StudyModeId, string> = {
  unlearned: 'Невыученные',
  learned: 'Выученные',
  random: 'Случайные',
  due: 'Повтор по интервалам',
  favorites: 'Избранное',
  weak: 'Слабые темы',
  write: 'Свой ответ',
  oral: 'Устное интервью',
  exam: 'Мини-экзамен',
  mistakes: 'Сложные вопросы',
};

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadCategoryContinue(): CategoryContinueSnapshot | null {
  const raw = readJson<CategoryContinueSnapshot>(CATEGORY_KEY);
  if (!raw?.category || typeof raw.updatedAt !== 'number') return null;
  return {
    category: raw.category,
    subcategory: raw.subcategory ?? null,
    framework: raw.framework ?? null,
    updatedAt: raw.updatedAt,
  };
}

export function saveCategoryContinue(snapshot: Omit<CategoryContinueSnapshot, 'updatedAt'>) {
  const next: CategoryContinueSnapshot = { ...snapshot, updatedAt: Date.now() };
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(next));
}

export function loadStudyContinue(): StudyContinueSnapshot | null {
  const raw = readJson<StudyContinueSnapshot>(STUDY_KEY);
  if (!raw?.mode || !Array.isArray(raw.questionIds) || typeof raw.cardIndex !== 'number') {
    return null;
  }
  return {
    mode: raw.mode,
    questionIds: raw.questionIds,
    cardIndex: raw.cardIndex,
    examSize: typeof raw.examSize === 'number' ? raw.examSize : 10,
    timerOn: Boolean(raw.timerOn),
    timerSeconds: typeof raw.timerSeconds === 'number' ? raw.timerSeconds : 60,
    examResults: raw.examResults,
    updatedAt: raw.updatedAt,
  };
}

export function saveStudyContinue(
  snapshot: Omit<StudyContinueSnapshot, 'updatedAt'>,
) {
  const next: StudyContinueSnapshot = { ...snapshot, updatedAt: Date.now() };
  localStorage.setItem(STUDY_KEY, JSON.stringify(next));
}

export function clearStudyContinue() {
  localStorage.removeItem(STUDY_KEY);
}

export function clearAllContinueLearning() {
  localStorage.removeItem(CATEGORY_KEY);
  localStorage.removeItem(STUDY_KEY);
}

export function importContinueSnapshots(snap?: {
  category?: CategoryContinueSnapshot | null;
  study?: StudyContinueSnapshot | null;
}) {
  if (snap?.category) {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(snap.category));
  } else {
    localStorage.removeItem(CATEGORY_KEY);
  }
  if (snap?.study) {
    localStorage.setItem(STUDY_KEY, JSON.stringify(snap.study));
  } else {
    localStorage.removeItem(STUDY_KEY);
  }
}

export function isCategoryContinueValid(snapshot: CategoryContinueSnapshot): boolean {
  if (!categoryIdsOrdered().includes(snapshot.category)) return false;
  if (snapshot.framework && snapshot.subcategory !== 'frameworks') return false;
  if (snapshot.subcategory) {
    const subs = subcategoriesFor(snapshot.category);
    if (!subs.some((s) => s.id === snapshot.subcategory)) return false;
  }
  if (snapshot.framework && !FRAMEWORK_LABELS[snapshot.framework]) return false;
  return true;
}

export function rebuildStudyDeck(
  questionIds: string[],
  questions: Question[],
): Question[] {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const deck: Question[] = [];
  for (const id of questionIds) {
    const q = byId.get(id);
    if (q) deck.push(q);
  }
  return deck;
}

export function resolveStudyResume(
  snapshot: StudyContinueSnapshot,
  questions: Question[],
): { deck: Question[]; cardIndex: number; examResults: StudyExamResultSnapshot[] } | null {
  const deck = rebuildStudyDeck(snapshot.questionIds, questions);
  if (deck.length === 0) return null;
  if (snapshot.cardIndex >= deck.length) return null;
  const cardIndex = Math.min(Math.max(0, snapshot.cardIndex), deck.length - 1);
  const examResults = snapshot.examResults ?? [];
  return { deck, cardIndex, examResults };
}

function categoryContinueCopy(snapshot: CategoryContinueSnapshot): { title: string; subtitle: string } {
  const parent = CATEGORY_LABELS[snapshot.category];
  if (snapshot.framework) {
    return {
      title: FRAMEWORK_LABELS[snapshot.framework],
      subtitle: `${parent} · Фреймворки`,
    };
  }
  if (snapshot.subcategory) {
    const sub = subcategoryLabel(snapshot.category, snapshot.subcategory) ?? snapshot.subcategory;
    return { title: sub, subtitle: parent };
  }
  return { title: parent, subtitle: 'Подкатегории' };
}

function studyContinueCopy(
  snapshot: StudyContinueSnapshot,
  deckLength: number,
): { title: string; subtitle: string } {
  const title = STUDY_MODE_LABELS[snapshot.mode];
  const card = Math.min(snapshot.cardIndex + 1, deckLength);
  return {
    title,
    subtitle: `Карточка ${card} из ${deckLength}`,
  };
}

export function pickHomeContinue(questions: Question[]): HomeContinue | null {
  const candidates: HomeContinue[] = [];

  const study = loadStudyContinue();
  if (study) {
    const resolved = resolveStudyResume(study, questions);
    if (resolved) {
      const copy = studyContinueCopy(study, resolved.deck.length);
      candidates.push({
        kind: 'study',
        snapshot: study,
        title: copy.title,
        subtitle: copy.subtitle,
      });
    }
  }

  const category = loadCategoryContinue();
  if (category && isCategoryContinueValid(category)) {
    const copy = categoryContinueCopy(category);
    candidates.push({
      kind: 'category',
      snapshot: category,
      title: copy.title,
      subtitle: copy.subtitle,
    });
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.snapshot.updatedAt - a.snapshot.updatedAt);
  return candidates[0];
}