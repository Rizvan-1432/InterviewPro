export type ExamDifficultyFilter = 'all' | 'middle_plus' | 'senior';

export const EXAM_SIZE_OPTIONS = [10, 20, 50] as const;
export type ExamSizeOption = (typeof EXAM_SIZE_OPTIONS)[number];

export const EXAM_WHOLE_MINUTES_OPTIONS = [5, 10, 15, 20] as const;