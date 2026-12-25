import { describe, expect, it } from 'vitest';
import { checkAnswerLocally, extractKeyPoints } from './answerCheck';

describe('checkAnswerLocally', () => {
  const reference =
    'Нужен Set или объект: проверка и вставка за амортизированное O(1). Память останется O(n). Array.includes сканирует массив.';

  it('extracts key points from the reference', () => {
    expect(extractKeyPoints(reference).length).toBeGreaterThan(0);
  });

  it('scores a close answer higher than an empty one', () => {
    const good = checkAnswerLocally(
      'includes даёт квадрат, лучше Set с проверкой за O(1), память O(n)',
      reference,
      'Найдите баг',
    );
    const empty = checkAnswerLocally('', reference, 'Найдите баг');
    expect(good.score).toBeGreaterThan(empty.score);
    expect(empty.missed.length).toBeGreaterThan(0);
    expect(good.followUp.length).toBeGreaterThan(10);
  });
});
