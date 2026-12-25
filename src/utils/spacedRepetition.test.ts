import { describe, expect, it } from 'vitest';
import { applyReviewGrade, isDue } from './spacedRepetition';
import { DEFAULT_CARD_PROGRESS } from '../types/progress';

const NOW = 1_700_000_000_000;

describe('applyReviewGrade', () => {
  it('again resets interval and marks not known', () => {
    const prev = {
      ...DEFAULT_CARD_PROGRESS,
      known: true,
      intervalDays: 7,
      nextReviewAt: NOW + 7 * 86400000,
      lapses: 1,
    };
    const next = applyReviewGrade(prev, 'again', NOW);
    expect(next.known).toBe(false);
    expect(next.intervalDays).toBe(0);
    expect(next.nextReviewAt).toBe(NOW);
    expect(next.lapses).toBe(2);
  });

  it('good increases interval and sets known', () => {
    const next = applyReviewGrade(undefined, 'good', NOW);
    expect(next.known).toBe(true);
    expect(next.intervalDays).toBeGreaterThanOrEqual(2);
    expect(next.nextReviewAt).toBeGreaterThan(NOW);
  });

  it('easy gives longer interval than good from same base', () => {
    const base = applyReviewGrade(undefined, 'good', NOW);
    const easy = applyReviewGrade(base, 'easy', NOW);
    expect(easy.intervalDays).toBeGreaterThanOrEqual(base.intervalDays);
  });
});

describe('isDue', () => {
  it('empty progress is due', () => {
    expect(isDue(undefined, NOW)).toBe(true);
  });

  it('respects nextReviewAt in future', () => {
    expect(
      isDue(
        { ...DEFAULT_CARD_PROGRESS, known: true, nextReviewAt: NOW + 1000, intervalDays: 1 },
        NOW,
      ),
    ).toBe(false);
  });
});