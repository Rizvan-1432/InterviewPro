import { createContext } from 'react';
import type { QuestionsSource } from '../api/loadQuestions';
import type { Question } from '../types';

export type QuestionsState =
  | { status: 'loading'; questions: Question[]; source: null }
  | { status: 'ready'; questions: Question[]; source: QuestionsSource }
  | { status: 'error'; questions: Question[]; source: QuestionsSource; message: string };

export type QuestionsCatalogContextValue = {
  state: QuestionsState;
  reload: () => Promise<void>;
};

export const QuestionsCatalogContext = createContext<QuestionsCatalogContextValue | null>(null);