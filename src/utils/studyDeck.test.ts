import { describe, expect, it } from 'vitest';
import type { Question } from '../types';
import type { ProgressMap } from '../types/progress';
import { buildStudyDeck, countDue, countExamPool, filterQuestionsByScope } from './studyDeck';
import { applyReviewGrade } from './spacedRepetition';

const q = (id: string, category: Question['category'] = 'frontend'): Question => ({
  id,
  category,
  subcategory: 'html',
  difficulty: 'junior',
  title: `Q ${id}`,
  answer: 'A',
  tags: [],
});

describe('filterQuestionsByScope', () => {
  it('filters by category and subcategory', () => {
    const items = [q('1'), q('2', 'backend')];
    const scoped = filterQuestionsByScope(items, { category: 'frontend', subcategory: 'html' });
    expect(scoped.map((x) => x.id)).toEqual(['1']);
  });
});

describe('buildStudyDeck', () => {
  const questions = [q('a'), q('b'), q('c')];

  it('unlearned excludes known cards', () => {
    const progress: ProgressMap = {
      a: applyReviewGrade(undefined, 'good'),
    };
    const deck = buildStudyDeck(questions, progress, 'unlearned');
    expect(deck.map((x) => x.id)).toEqual(['b', 'c']);
  });

  it('exam uses only learned questions', () => {
    const progress: ProgressMap = {
      a: applyReviewGrade(undefined, 'good'),
      b: applyReviewGrade(undefined, 'again'),
    };
    const deck = buildStudyDeck(questions, progress, 'exam', { examSize: 10 });
    expect(deck.map((x) => x.id)).toEqual(['a']);
  });

  it('exam difficulty keeps matching learned questions and does not fall back', () => {
    const mixed: Question[] = [
      { ...q('j1'), difficulty: 'junior' },
      { ...q('j2'), difficulty: 'junior' },
      { ...q('j3'), difficulty: 'junior' },
      { ...q('s1'), difficulty: 'senior' },
    ];
    const progress: ProgressMap = {
      j1: applyReviewGrade(undefined, 'good'),
      j2: applyReviewGrade(undefined, 'good'),
      j3: applyReviewGrade(undefined, 'good'),
    };

    expect(countExamPool(mixed, progress, 'senior')).toBe(0);
    expect(buildStudyDeck(mixed, progress, 'exam', { examSize: 10, examDifficulty: 'senior' })).toEqual(
      [],
    );

    const withSenior: ProgressMap = {
      ...progress,
      s1: applyReviewGrade(undefined, 'good'),
    };
    expect(countExamPool(mixed, withSenior, 'senior')).toBe(1);
    expect(
      buildStudyDeck(mixed, withSenior, 'exam', { examSize: 10, examDifficulty: 'senior' }).map(
        (item) => item.id,
      ),
    ).toEqual(['s1']);
  });

  it('due mode only includes cards ready for review', () => {
    const now = Date.now();
    const progress: ProgressMap = {
      a: applyReviewGrade(undefined, 'again', now - 5000),
    };
    const deck = buildStudyDeck(questions, progress, 'due', { now });
    expect(deck.some((x) => x.id === 'a')).toBe(true);
  });
});

describe('countDue', () => {
  it('counts cards that are due', () => {
    const questions = [q('x')];
    const progress: ProgressMap = { x: applyReviewGrade(undefined, 'again') };
    expect(countDue(questions, progress)).toBe(1);
  });
});