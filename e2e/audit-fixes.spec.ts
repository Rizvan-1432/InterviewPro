import { test, expect, type Page } from '@playwright/test';

const JUNIOR_FIXTURE = [
  {
    id: 'e2e-j1',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'E2E: что такое HTML?',
    answer: 'Язык разметки.',
    tags: ['e2e'],
  },
  {
    id: 'e2e-j2',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'E2E: что такое CSS?',
    answer: 'Каскадные таблицы стилей.',
    tags: ['e2e'],
  },
  {
    id: 'e2e-j3',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'E2E: зачем нужен alt?',
    answer: 'Текстовая альтернатива.',
    tags: ['e2e'],
  },
];

async function mockCatalog(page: Page, fixture = JUNIOR_FIXTURE) {
  await page.route('**/questions', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(fixture),
    });
  });
  await page.route('**/api/questions', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(fixture),
    });
  });
}

async function seedLearned(page: Page, ids: string[]) {
  await page.addInitScript((knownIds: string[]) => {
    const now = Date.now();
    const progress: Record<string, unknown> = {};
    for (const id of knownIds) {
      progress[id] = {
        known: true,
        favorite: false,
        intervalDays: 2,
        nextReviewAt: now + 2 * 24 * 60 * 60 * 1000,
        lapses: 0,
        lastReviewedAt: now,
      };
    }
    localStorage.setItem('it-interview.progress', JSON.stringify(progress));
    localStorage.setItem('it-interview.known', JSON.stringify(knownIds));
  }, ids);
}

test.beforeEach(async ({ page }) => {
  await mockCatalog(page);
});

test('мини-экзамен Senior не подмешивает Junior, если нет выученных Senior', async ({ page }) => {
  await seedLearned(page, ['e2e-j1', 'e2e-j2', 'e2e-j3']);
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await expect(page.getByRole('heading', { name: 'Режимы тренировки' })).toBeVisible();

  await page.getByLabel('Сложность').selectOption('senior');
  await expect(page.getByText('нет выученных вопросов уровня Senior')).toBeVisible();
  await expect(page.getByRole('button', { name: /Мини-экзамен/ })).toBeDisabled();
  await expect(page.getByText('E2E: что такое CSS?')).toHaveCount(0);
});

test('клик «Все» сбрасывает «Не выученные» и возвращает сетку категорий', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Категории' }).click();
  await expect(page.getByRole('heading', { name: 'Категории' })).toBeVisible();

  await page.getByRole('button', { name: 'Не выученные' }).click();
  await expect(page.getByText('E2E: что такое HTML?')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Не выученные' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Все', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Все', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Не выученные' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: /Frontend/i })).toBeVisible();
  await expect(page.getByText('E2E: что такое HTML?')).toHaveCount(0);
});

test('на экране «Выучено» число вопросов склоняется по-русски', async ({ page }) => {
  await seedLearned(page, ['e2e-j1']);
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Выучено' }).click();
  await expect(page.getByText('1 вопрос')).toBeVisible();
});

test('браузерная кнопка «Назад» возвращает на предыдущий экран приложения', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Привет,/ })).toBeVisible();

  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Категории' }).click();
  await expect(page).toHaveURL(/\/categories$/);
  await expect(page.getByRole('heading', { name: 'Категории' })).toBeVisible();

  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await expect(page).toHaveURL(/\/practice$/);
  await expect(page.getByRole('heading', { name: 'Режимы тренировки' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/categories$/);
  await expect(page.getByRole('heading', { name: 'Категории' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: /Привет,/ })).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/categories$/);
  await expect(page.getByRole('heading', { name: 'Категории' })).toBeVisible();
});

test('Back после фильтров в категориях возвращает экран вместе с URL', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Категории' }).click();
  await page.getByRole('button', { name: 'Не выученные' }).click();
  await page.getByRole('button', { name: 'Все', exact: true }).click();
  await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
  await expect(page.getByRole('heading', { name: 'Режимы тренировки' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/categories$/);
  await expect(page.getByRole('heading', { name: 'Категории' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Режимы тренировки' })).toHaveCount(0);
});

test('форма аккаунта показывает русские ошибки вместо браузерных подсказок', async ({ page }) => {
  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Профиль' })).toBeVisible();
  const submit = page.getByRole('button', { name: 'Войти' });
  if ((await submit.count()) === 0) {
    test.skip(true, 'API аккаунтов недоступен в этом окружении');
  }
  await submit.click();
  await expect(page.getByText('Укажите email')).toBeVisible();
  await expect(page.getByText('Укажите пароль')).toBeVisible();
});

test.describe('мобильная вёрстка своего ответа', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('кнопка «Пропустить без оценки» не перекрывается нижней навигацией', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Главная навигация' }).getByRole('button', { name: 'Практика' }).click();
    await page.getByRole('button', { name: 'Напиши / ответь вслух' }).click();
    await page.getByRole('button', { name: 'Сверить с эталоном' }).click();

    const skip = page.getByRole('button', { name: 'Пропустить без оценки' });
    await expect(skip).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Главная навигация' });
    await expect(nav).toBeVisible();

    const skipBox = await skip.boundingBox();
    const navBox = await nav.boundingBox();
    expect(skipBox).toBeTruthy();
    expect(navBox).toBeTruthy();
    expect(skipBox!.y + skipBox!.height).toBeLessThanOrEqual(navBox!.y + 1);
  });
});
