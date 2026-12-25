import { test, expect, type Page } from '@playwright/test';

const FIXTURE = [
  {
    id: 'e2e-w1',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'junior',
    title: 'E2E: что такое замыкание?',
    answer: 'Замыкание хранит доступ к переменным внешней функции даже после её завершения.',
    tags: ['e2e'],
  },
  {
    id: 'e2e-w2',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'senior',
    title: 'E2E: senior вопрос про event loop',
    answer: 'Микрозадачи выполняются до следующей макрозадачи.',
    tags: ['e2e'],
  },
];

async function mockCatalog(page: Page) {
  await page.route('**/questions', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURE) });
  });
  await page.route('**/api/questions', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FIXTURE) });
  });
  await page.route('**/evaluate-answer', async (route) => {
    await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'off' }) });
  });
  await page.route('**/auth/providers', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ google: false, github: false }),
    });
  });
}

test.beforeEach(async ({ page }) => {
  await mockCatalog(page);
});

test('свой ответ показывает локальную проверку покрытия', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await page.getByRole('button', { name: 'Напиши / ответь вслух' }).click();
  await page.getByPlaceholder('Ключевые тезисы ответа…').fill('Замыкание хранит доступ к переменным внешней функции');
  await page.getByRole('button', { name: 'Сверить с эталоном' }).click();
  await expect(page.getByText('Покрытие эталона:')).toBeVisible();
  await expect(page.getByText('локальная проверка')).toBeVisible();
});

test('кнопка диктовки скрыта без SpeechRecognition', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechRecognition', { value: undefined });
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined });
  });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await page.getByRole('button', { name: 'Напиши / ответь вслух' }).click();
  await expect(page.getByRole('button', { name: 'Диктовать ответ' })).toHaveCount(0);
});

test('мини-экзамен показывает таймер на вопрос', async ({ page }) => {
  await page.addInitScript(() => {
    const now = Date.now();
    const progress = {
      'e2e-w1': {
        known: true,
        favorite: false,
        intervalDays: 2,
        nextReviewAt: now + 86400000,
        lapses: 0,
        lastReviewedAt: now,
        lastGrade: 'good',
      },
    };
    localStorage.setItem('it-interview.progress', JSON.stringify(progress));
    localStorage.setItem('it-interview.known', JSON.stringify(['e2e-w1']));
  });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await page.getByLabel('Таймер на вопрос').selectOption('60');
  await page.getByRole('button', { name: /Мини-экзамен/ }).click();
  await expect(page.getByText('На карточку:')).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Оставшееся время на вопрос' })).toBeVisible();
});

test('профиль показывает слабые места и запускает повтор', async ({ page }) => {
  await page.addInitScript(() => {
    const now = Date.now();
    const progress = {
      'e2e-w1': {
        known: false,
        favorite: false,
        intervalDays: 0,
        nextReviewAt: now,
        lapses: 2,
        lastReviewedAt: now,
        lastGrade: 'again',
      },
    };
    localStorage.setItem('it-interview.progress', JSON.stringify(progress));
  });
  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Слабые места по категориям' })).toBeVisible();
  await page.getByRole('button', { name: 'Повторить сложные вопросы' }).click();
  await expect(page.getByText('E2E: что такое замыкание?')).toBeVisible();
});

test('профиль объясняет, что OAuth ещё не настроен', async ({ page }) => {
  await page.goto('/profile');
  await expect(page.getByText('Вход через Google и GitHub появится')).toBeVisible();
});
