import type { QuestionRow } from '../api';
import { questionsToCsv } from './catalogCsv';

export type CatalogExportPayload = {
  app: 'interviewpro';
  version: 1;
  exportedAt: string;
  questions: QuestionRow[];
};

export function buildCatalogExportJson(rows: QuestionRow[]): string {
  const payload: CatalogExportPayload = {
    app: 'interviewpro',
    version: 1,
    exportedAt: new Date().toISOString(),
    questions: rows,
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function downloadTextFile(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function exportCatalogJson(rows: QuestionRow[]) {
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  downloadTextFile(
    `interviewpro-catalog-${stamp}.json`,
    buildCatalogExportJson(rows),
    'application/json;charset=utf-8',
  );
}

export function exportCatalogCsv(rows: QuestionRow[]) {
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  downloadTextFile(`interviewpro-catalog-${stamp}.csv`, questionsToCsv(rows), 'text/csv;charset=utf-8');
}