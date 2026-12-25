import { describe, expect, it } from 'vitest';
import { ruCards, ruCount, ruGrades, ruPlural, ruQuestions } from './ruPlural';

describe('ruPlural', () => {
  it('uses 1 / 2–4 / 5+ rules including teens and tens', () => {
    expect(ruPlural(1, 'вопрос', 'вопроса', 'вопросов')).toBe('вопрос');
    expect(ruPlural(2, 'вопрос', 'вопроса', 'вопросов')).toBe('вопроса');
    expect(ruPlural(4, 'вопрос', 'вопроса', 'вопросов')).toBe('вопроса');
    expect(ruPlural(5, 'вопрос', 'вопроса', 'вопросов')).toBe('вопросов');
    expect(ruPlural(11, 'вопрос', 'вопроса', 'вопросов')).toBe('вопросов');
    expect(ruPlural(21, 'вопрос', 'вопроса', 'вопросов')).toBe('вопрос');
    expect(ruPlural(22, 'вопрос', 'вопроса', 'вопросов')).toBe('вопроса');
    expect(ruPlural(34, 'карточка', 'карточки', 'карточек')).toBe('карточки');
    expect(ruPlural(0, 'вопрос', 'вопроса', 'вопросов')).toBe('вопросов');
  });

  it('formats counted nouns used in the UI', () => {
    expect(ruQuestions(1)).toBe('1 вопрос');
    expect(ruQuestions(37)).toBe('37 вопросов');
    expect(ruCards(34)).toBe('34 карточки');
    expect(ruGrades(4)).toBe('4 оценки');
    expect(ruCount(1, 'запись', 'записи', 'записей')).toBe('1 запись');
  });
});
