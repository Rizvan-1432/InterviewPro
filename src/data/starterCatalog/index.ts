import type { Question } from '../../types';

/** Стартовый набор для пустой БД и импорта в админке (категория Vibe Coder). */
export const STARTER_CATALOG_QUESTIONS: Question[] = [
  {
    id: 'vc-ai-001',
    category: 'vibe_coder',
    subcategory: 'ai_vibe',
    difficulty: 'junior',
    title: 'Что такое Vibe Coding в контексте разработки с ИИ?',
    answer:
      'Подход, где разработчик задаёт намерение, контекст и ограничения, а ИИ генерирует черновик кода; человек проверяет, тестирует и отвечает за результат. Ключ — короткие итерации, явные критерии готовности и ревью, а не «слепое» принятие ответа модели.',
    tags: ['vibe', 'ai', 'workflow'],
  },
  {
    id: 'vc-ai-002',
    category: 'vibe_coder',
    subcategory: 'ai_vibe',
    difficulty: 'middle',
    title: 'Как сформулировать промпт для фичи, чтобы снизить галлюцинации?',
    answer:
      'Укажите роль, стек, границы задачи, формат ответа, что нельзя менять, примеры входа/выхода и критерии приёмки. Дайте ссылки на файлы/модули. Просите план, затем дифф. Для рискованных мест — попросите перечислить допущения и неизвестные.',
    tags: ['prompt', 'quality'],
  },
  {
    id: 'vc-cur-001',
    category: 'vibe_coder',
    subcategory: 'cursor_stack',
    difficulty: 'junior',
    title: 'Зачем в Cursor нужны Rules и чем они отличаются от Skills?',
    answer:
      'Rules — постоянные инструкции проекта (стиль, архитектура, запреты); применяются к агенту автоматически. Skills — переиспользуемые сценарии по запросу (например, «создай PR», «прогони тесты»). Rules задают рамки, skills — воспроизводимые процедуры.',
    tags: ['cursor', 'rules', 'skills'],
  },
  {
    id: 'vc-cur-002',
    category: 'vibe_coder',
    subcategory: 'cursor_stack',
    difficulty: 'middle',
    title: 'Что такое MCP и когда подключать его к агенту?',
    answer:
      'Model Context Protocol — стандарт доступа агента к внешним инструментам (баг-трекер, БД, документация). Подключайте, когда задача требует живых данных или действий вне репозитория. Минимизируйте права, логируйте вызовы, не давайте секреты в промпт.',
    tags: ['mcp', 'agents', 'tools'],
  },
  {
    id: 'vc-cur-003',
    category: 'vibe_coder',
    subcategory: 'cursor_stack',
    difficulty: 'senior',
    title: 'Как организовать работу агента в монорепозитории?',
    answer:
      'Явные границы пакетов в rules, ссылки на OWNER/архитектурные ADR, маленькие задачи с проверкой типов и линтера. Запретить массовый рефакторинг без запроса. Использовать .cursorignore для артефактов. После каждого шага — дифф и таргетные тесты затронутых пакетов.',
    tags: ['monorepo', 'agent', 'ci'],
  },
  {
    id: 'vc-fe-001',
    category: 'vibe_coder',
    subcategory: 'frontend',
    difficulty: 'middle',
    title: 'Как попросить ИИ сверстать компонент, не ломая дизайн-систему?',
    answer:
      'Дайте токены (цвета, радиусы, отступы), существующие примитивы (Button, Card), пример соседнего компонента и требования a11y. Попросите только нужные файлы, без лишних зависимостей. Проверьте адаптив, фокус, контраст и состояния loading/error.',
    tags: ['frontend', 'design-system'],
  },
  {
    id: 'vc-be-001',
    category: 'vibe_coder',
    subcategory: 'backend_api',
    difficulty: 'middle',
    title: 'Как безопасно генерировать REST endpoint с ИИ?',
    answer:
      'Опишите контракт, коды ошибок, валидацию DTO, auth-роль, idempotency для POST. Требуйте тесты на happy path и 4xx. Проверьте SQL-инъекции, лимиты пагинации, утечки полей в ответе. Не доверяйте авторизацию «по умолчанию» — явно укажите guard.',
    tags: ['api', 'security', 'nestjs'],
  },
  {
    id: 'vc-db-001',
    category: 'vibe_coder',
    subcategory: 'databases',
    difficulty: 'middle',
    title: 'Что проверить в миграции, которую предложил ИИ?',
    answer:
      'Обратимость или план отката, блокировки на больших таблицах, индексы CONCURRENTLY, дефолты для NOT NULL, влияние на прод-данные. Прогон на копии, оценка времени. Согласованность с Prisma/ORM-схемой и сидами.',
    tags: ['postgres', 'migrations', 'prisma'],
  },
  {
    id: 'vc-sec-001',
    category: 'vibe_coder',
    subcategory: 'security',
    difficulty: 'senior',
    title: 'Риски утечки секретов при работе с AI-агентом',
    answer:
      'Секреты в промптах, логах, скриншотах контекста, коммитах .env, MCP с широкими правами. Митigation: secret scanner, .cursorignore, отдельные read-only ключи, redaction в CI, политика «не вставлять prod credentials в чат», review диффа перед push.',
    tags: ['secrets', 'owasp', 'compliance'],
  },
  {
    id: 'vc-qa-001',
    category: 'vibe_coder',
    subcategory: 'git_qa',
    difficulty: 'junior',
    title: 'Какой минимальный чеклист перед merge AI-сгенерированного PR?',
    answer:
      'Линтер/типы/тесты зелёные, scope PR соответствует задаче, нет мёртвого кода и debug-логов, обновлены доки при смене контракта, пройдено ручное smoke-тестирование критичного пути, нет секретов и лишних зависимостей.',
    tags: ['pr', 'review', 'qa'],
  },
  {
    id: 'vc-ops-001',
    category: 'vibe_coder',
    subcategory: 'devops_deploy',
    difficulty: 'middle',
    title: 'Как описать ИИ-задачу на настройку CI/CD?',
    answer:
      'Укажите платформу (GitHub Actions, Vercel), триггеры, кэш, матрицу Node, шаги lint/test/build, секреты по именам (без значений), политику веток. Попросите объяснить каждый шаг и failure modes. Проверьте, что пайплайн не пушит артефакты с токенами.',
    tags: ['ci', 'deploy', 'github-actions'],
  },
  {
    id: 'vc-ag-001',
    category: 'vibe_coder',
    subcategory: 'advanced_agents',
    difficulty: 'senior',
    title: 'Когда уместен мультиагентный workflow (планировщик + исполнитель)?',
    answer:
      'При больших задачах с независимыми подзадачами и чёткими интерфейсами между ними. Планировщик декомпозирует, исполнитель делает минимальный дифф, ревьюер/тест-агент проверяет. Нужны лимиты итераций, стоп-условия и единый источник правды (issue, spec), иначе растут стоимость и расхождение контекста.',
    tags: ['agents', 'architecture', 'cost'],
  },
];