import { test, expect } from '@playwright/test';

const EXISTING = [
  {
    id: 'adm-1',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'Существующий вопрос',
    answer: 'Ответ',
    tags: [],
  },
];

test.describe('админка каталога', () => {
  test.use({ baseURL: 'http://127.0.0.1:5174' });

  test.beforeEach(async ({ page }) => {
    await page.route('**/health', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok' }) });
    });
    await page.route('**/admin/ping', async (route) => {
      await route.fulfill({ status: 200, body: 'ok' });
    });
    await page.route('**/questions', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(EXISTING) });
        return;
      }
      await route.continue();
    });
    await page.route('**/api/questions', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(EXISTING) });
    });
    await page.route('**/api/health', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok' }) });
    });
    await page.route('**/api/admin/ping', async (route) => {
      await route.fulfill({ status: 200, body: 'ok' });
    });
  });

  test('отклоняет импорт с чужой категорией и показывает превью Senior-пака', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'InterviewPro Admin' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Вопросы по категориям' })).toBeVisible();

    await page.getByRole('button', { name: 'Вставить текст' }).click();
    await page.locator('.catalog-import__textarea').fill(
      JSON.stringify([
        {
          id: 'bad-1',
          category: 'mobile',
          difficulty: 'senior',
          title: 'Чужая категория',
          answer: 'Нельзя',
          tags: [],
        },
      ]),
    );
    await page.getByRole('button', { name: 'Превью импорта' }).click();
    await expect(page.getByText('не входит в список приложения')).toBeVisible();

    await page.getByRole('button', { name: 'Senior и практические кейсы' }).click();
    await expect(page.getByRole('heading', { name: 'Превью импорта' })).toBeVisible();
    await expect(page.getByText('создать 31, обновить 0, пропустить 0')).toBeVisible();
  });
});
