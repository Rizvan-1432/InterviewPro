import { CATEGORY_ORDER, type StudyCategoryId } from '@ip/constants/categories';
import { CATEGORY_SUBCATEGORIES } from '@ip/constants/categorySubcategories';
import { FRAMEWORK_SUBCATEGORY_ORDER } from '@ip/constants/frameworkSubcategories';
import type { QuestionRow } from '../api';

const DIFFICULTIES = new Set(['junior', 'middle', 'senior']);

export type CatalogValidationIssue = {
  index: number;
  id: string;
  message: string;
};

export function validateCatalogRow(row: QuestionRow, index: number): CatalogValidationIssue[] {
  const issues: CatalogValidationIssue[] = [];
  const id = row.id.trim() || `строка ${index + 1}`;
  const push = (message: string) => issues.push({ index, id, message });

  if (!CATEGORY_ORDER.includes(row.category as StudyCategoryId)) {
    push(`категория «${row.category}» не входит в список приложения`);
  }
  if (!DIFFICULTIES.has(row.difficulty)) {
    push(`уровень «${row.difficulty}» недопустим — нужен junior, middle или senior`);
  }
  if (!row.title.trim()) push('пустой заголовок');
  if (!row.answer.trim()) push('пустой ответ');

  if (row.subcategory) {
    if (!CATEGORY_ORDER.includes(row.category as StudyCategoryId)) {
      push(`подкатегория «${row.subcategory}» указана при неизвестной категории`);
    } else {
      const allowed = CATEGORY_SUBCATEGORIES[row.category as StudyCategoryId];
      if (!allowed.some((item) => item.id === row.subcategory)) {
        push(`подкатегория «${row.subcategory}» не принадлежит категории «${row.category}»`);
      }
    }
  }

  if (row.framework) {
    if (row.subcategory !== 'frameworks') {
      push('поле framework допустимо только для подкатегории frameworks');
    } else if (!(FRAMEWORK_SUBCATEGORY_ORDER as readonly string[]).includes(row.framework)) {
      push(`фреймворк «${row.framework}» не входит в список приложения`);
    }
  }

  return issues;
}

export function validateCatalogRows(rows: QuestionRow[]): CatalogValidationIssue[] {
  return rows.flatMap((row, index) => validateCatalogRow(row, index));
}

export function formatValidationIssues(issues: CatalogValidationIssue[]): string {
  return issues
    .slice(0, 12)
    .map((issue) => `${issue.id}: ${issue.message}`)
    .join('\n');
}
