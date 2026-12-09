import type { Question } from '../types';
import { FRAMEWORK_QUESTIONS } from './frameworkQuestions';
import { SUBCATEGORY_QUESTIONS } from './subcategoryQuestions';

/**
 * Статический каталог намеренно пуст.
 * Источник вопросов — API / админка. Не заполняйте этот файл «демо»-списком.
 */
export const QUESTIONS: Question[] = [
  ...FRAMEWORK_QUESTIONS,
  ...SUBCATEGORY_QUESTIONS,
];
