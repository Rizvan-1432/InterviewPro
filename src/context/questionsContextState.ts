import { createContext } from 'react';
import type { QuestionsSource } from '../api/loadQuestions';
import type { Question } from '../types';

export type CatalogMeta = {
  syncedAt: number | null;
  fromCache: boolean;
  offline: boolean;
  fetchFailed: boolean;
};

export type QuestionsState =
  | { status: 'loading'; questions: Question[]; source: null }
  | { status: 'ready'; questions: Question[]; source: QuestionsSource; catalogMeta: CatalogMeta }
  | {
      status: 'error';
      questions: Question[];
      source: QuestionsSource | null;
      message: string;
      catalogMeta: CatalogMeta;
    };

export type QuestionsCatalogContextValue = {
  state: QuestionsState;
  reload: () => Promise<void>;
  online: boolean;
};

export const QuestionsCatalogContext = createContext<QuestionsCatalogContextValue | null>(null);