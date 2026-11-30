import { useContext } from 'react';
import { QuestionsCatalogContext } from '../context/questionsContextState';
import type { Question } from '../types';

export function useQuestionsCatalog() {
  const ctx = useContext(QuestionsCatalogContext);
  if (!ctx) throw new Error('useQuestionsCatalog must be used within QuestionsProvider');
  return ctx;
}

export function useQuestionsState() {
  return useQuestionsCatalog().state;
}

export function useQuestions(): Question[] {
  return useQuestionsCatalog().state.questions;
}

export function useReloadQuestions() {
  return useQuestionsCatalog().reload;
}