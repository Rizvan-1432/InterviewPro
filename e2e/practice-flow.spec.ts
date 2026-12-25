import { test, expect } from '@playwright/test';

const FIXTURE = [
  {
    id: 'e2e-q1',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'E2E: что такое семантика HTML?',
    answer: 'Смысловые теги section, article, nav.',
    tags: ['e2e'],
  },
  {
    id: 'e2e-q2',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'E2E: зачем alt у img?',
    answer: 'Текстовая альтернатива для доступности.',
    tags: ['e2e'],
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('**/questions', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURE) });
  });
  await page.route('**/api/questions', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURE) });
  });
});

test('категории → вопрос → практика → оценка → due на главной', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Категории' }).click();
  await page.getByRole('button', { name: /frontend/i }).click();
  await page.getByRole('button', { name: /HTML/ }).click();
  await expect(page.getByText('E2E: что такое семантика HTML?')).toBeVisible();
  await page.getByText('E2E: что такое семантика HTML?').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: /закрыть/i }).click();

  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await page.getByRole('button', { name: 'Только невыученные' }).click();
  await expect(page.getByText('E2E: что такое семантика HTML?')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Показать ответ' }).click();
  await page.getByRole('button', { name: /^Знаю/ }).click();

  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Главная' }).click();
  await expect(page.getByText('к повтору', { exact: false }).first()).toBeVisible();
});