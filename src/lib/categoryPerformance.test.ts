import { describe, expect, it } from 'vitest';
import type { Question } from '../types';
import type { ProgressMap } from '../types/progress';
import { collectWeakQuestionIds, computeCategoryPerformance } from './categoryPerformance';

const q = (id: string, category: Question['category']): Question => ({
  id,
  category,
  difficulty: 'junior',
  title: id,
  answer: 'a',
  tags: [],
});

describe('category performance', () => {
  it('counts misses and collects weak questions', () => {
    const questions = [q('a', 'frontend'), q('b', 'frontend'), q('c', 'backend')];
    const progress: ProgressMap = {
      a: {
        known: false,
        favorite: false,
        intervalDays: 0,
        nextReviewAt: 1,
        lapses: 2,
        lastReviewedAt: 1,
        lastGrade: 'again',
      },
      b: {
        known: true,
        favorite: false,
        intervalDays: 2,
        nextReviewAt: 2,
        lapses: 0,
        lastReviewedAt: 2,
        lastGrade: 'good',
      },
    };
    const rows = computeCategoryPerformance(questions, progress);
    const frontend = rows.find((r) => r.id === 'frontend');
    expect(frontend?.misses).toBe(1);
    expect(frontend?.hits).toBe(1);
    expect(frontend?.accuracy).toBe(50);
    expect(collectWeakQuestionIds(questions, progress)).toEqual(['a']);
  });
});
