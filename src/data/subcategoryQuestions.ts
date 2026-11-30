import type { Question } from '../types';

/** Вопросы по подкатегориям (кроме Frontend html–tooling и frameworks). */
export const SUBCATEGORY_QUESTIONS: Question[] = [
  // —— Basics: os, career + доп. git/cs ——
  {
    id: 'ba-git-2',
    category: 'basics',
    subcategory: 'git',
    difficulty: 'middle',
    title: 'Чем merge отличается от rebase?',
    answer:
      'Merge сохраняет ветвление и merge commit; история честная, но лесовидная. Rebase переписывает коммиты поверх другой ветки — линейная история, но нельзя rebase публичных веток без согласования. На собесе: squash vs merge в GitHub.',
    tags: ['Git'],
  },
  {
    id: 'ba-cs-2',
    category: 'basics',
    subcategory: 'cs',
    difficulty: 'junior',
    title: 'Что такое стек и очередь?',
    answer:
      'Стек LIFO — вызовы функций, undo. Очередь FIFO — задачи, BFS. Реализации на массивах или связных списках; дек для sliding window. Свяжи с собеседованием по структурам данных.',
    tags: ['fundamentals'],
  },
  {
    id: 'ba-os-1',
    category: 'basics',
    subcategory: 'os',
    difficulty: 'junior',
    title: 'Чем RAM отличается от диска с точки зрения приложения?',
    answer:
      'RAM — байты с наносекундным доступом, volatile. Диск/SSD — persistent, медленнее на порядки. Своп переносит страницы в диск. Кэширование и денормализация — ответ на разницу latencies.',
    tags: ['OS'],
  },
  {
    id: 'ba-os-2',
    category: 'basics',
    subcategory: 'os',
    difficulty: 'middle',
    title: 'Что делает планировщик ОС?',
    answer:
      'Распределяет время CPU между процессами/потоками: time slice, приоритеты, preemption. На сервере важны run queue и context switch overhead. В контейнерах лимиты cgroups.',
    tags: ['OS'],
  },
  {
    id: 'ba-cr-1',
    category: 'basics',
    subcategory: 'career',
    difficulty: 'junior',
    title: 'Как структурировать ответ по STAR на собеседовании?',
    answer:
      'Situation, Task, Action, Result — конкретная история с метрикой результата. Для конфликтов и фейлов тоже STAR. 1–2 минуты, без лишней воды.',
    tags: ['soft skills'],
  },
  {
    id: 'ba-cr-2',
    category: 'basics',
    subcategory: 'career',
    difficulty: 'middle',
    title: 'Какие вопросы задать компании на финальном этапе?',
    answer:
      'Про код-ревью, on-call, техдолг, метрики команды, путь релиза в прод. Показывает зрелость и помогает оценить fit. Избегай только вопросов про отпуск в первые минуты.',
    tags: ['soft skills'],
  },
  // —— Backend ——
  {
    id: 'be-arch-1',
    category: 'backend',
    subcategory: 'architecture',
    difficulty: 'middle',
    title: 'Чем монолит отличается от микросервисов на старте проекта?',
    answer:
      'Монолит — проще деплой, отладка, транзакции в одной БД. Микросервисы — независимый deploy и масштаб, но сеть, observability, распределённые транзакции. Не дроби без боли в монолите.',
    tags: ['architecture'],
  },
  {
    id: 'be-arch-2',
    category: 'backend',
    subcategory: 'architecture',
    difficulty: 'senior',
    title: 'Что такое CQRS и когда он оправдан?',
    answer:
      'Разделение моделей чтения и записи. Оправдан при разной нагрузке read/write и сложных проекциях. Цена — eventual consistency, дублирование логики. Не для CRUD из коробки.',
    tags: ['CQRS'],
  },
  {
    id: 'be-auth-1',
    category: 'backend',
    subcategory: 'auth',
    difficulty: 'middle',
    title: 'Чем JWT access отличается от refresh token?',
    answer:
      'Access короткоживущий, в заголовке API. Refresh долгоживущий, только на auth endpoint, хранится secure. Ротация refresh при компрометации. Не клади секреты в JWT payload — он base64, не шифр.',
    tags: ['JWT'],
  },
  {
    id: 'be-auth-2',
    category: 'backend',
    subcategory: 'auth',
    difficulty: 'junior',
    title: 'В чём разница между authentication и authorization?',
    answer:
      'Authentication — кто ты (логин, MFA). Authorization — что тебе разрешено (роли, ACL, policy). 401 vs 403 в HTTP. Проверяй права на сервере, не только в UI.',
    tags: ['auth'],
  },
  {
    id: 'be-ms-1',
    category: 'backend',
    subcategory: 'microservices',
    difficulty: 'middle',
    title: 'Какие паттерны связи между микросервисами?',
    answer:
      'Sync REST/gRPC, async events через брокер. Saga для распределённых транзакций (choreography vs orchestration). API Gateway для клиентов. Circuit breaker против каскадных падений.',
    tags: ['microservices'],
  },
  {
    id: 'be-ms-2',
    category: 'backend',
    subcategory: 'microservices',
    difficulty: 'senior',
    title: 'Что такое идемпотентность consumer в очереди?',
    answer:
      'Повторная доставка не дублирует эффект: идемпотентный ключ, upsert, dedup store. at-least-once без идемпотентности = дубликаты заказов. Свяжи с HTTP PUT/DELETE.',
    tags: ['messaging'],
  },
  // —— Databases ——
  {
    id: 'db-sql-1',
    category: 'databases',
    subcategory: 'sql',
    difficulty: 'junior',
    title: 'Чем INNER JOIN отличается от LEFT JOIN?',
    answer:
      'INNER — только совпавшие строки. LEFT — все слева + match справа или NULL. RIGHT/ FULL реже. На собесе нарисуй Venn и укажи влияние на COUNT(*).',
    tags: ['SQL'],
  },
  {
    id: 'db-sql-2',
    category: 'databases',
    subcategory: 'sql',
    difficulty: 'middle',
    title: 'Когда использовать подзапрос, а когда JOIN?',
    answer:
      'JOIN часто эффективнее и читаемее для реляций. Подзапросы для EXISTS, агрегатов по группе, когда JOIN раздувает строки. Оптимизатор может переписать — смотри EXPLAIN.',
    tags: ['SQL'],
  },
  {
    id: 'db-pg-2',
    category: 'databases',
    subcategory: 'postgres',
    difficulty: 'senior',
    title: 'Что делает VACUUM в PostgreSQL?',
    answer:
      'Убирает мёртвые версии строк после MVCC, освобождает место для reuse. Autovacuum по порогу. Bloat при долгих транзакциях. VACUUM FULL — блокирующий, редко на проде.',
    tags: ['PostgreSQL'],
  },
  {
    id: 'db-idx-2',
    category: 'databases',
    subcategory: 'indexes',
    difficulty: 'middle',
    title: 'B-tree vs Hash индекс в PostgreSQL',
    answer:
      'B-tree — диапазоны, сортировка, equality (по умолчанию). Hash — только equality, редкий случай. GIN/GiST для JSON, full-text, гео. Partial index для узкого WHERE.',
    tags: ['indexes'],
  },
  {
    id: 'db-tx-1',
    category: 'databases',
    subcategory: 'transactions',
    difficulty: 'middle',
    title: 'ACID — расшифруй и зачем',
    answer:
      'Atomicity, Consistency, Isolation, Durability. Транзакция либо целиком, либо откат. Уровни изоляции лечат dirty/non-repeatable/phantom reads. CAP — другой разговор для распределённых БД.',
    tags: ['SQL'],
  },
  {
    id: 'db-tx-2',
    category: 'databases',
    subcategory: 'transactions',
    difficulty: 'senior',
    title: 'Что такое deadlock и как с ним бороться?',
    answer:
      'Взаимная блокировка транзакций на ресурсах. СУБД детектит и убивает victim. Профилактика: единый порядок блокировок, короткие транзакции, индексы. Retry с jitter в приложении.',
    tags: ['transactions'],
  },
  {
    id: 'db-nosq-1',
    category: 'databases',
    subcategory: 'nosql',
    difficulty: 'middle',
    title: 'Когда выбрать document store (MongoDB)?',
    answer:
      'Гибкая схема, вложенные документы, горизонтальный шардинг. Хуже сложные JOIN и строгая консистентность. Моделируй доступ по query patterns, не как реляционную копию.',
    tags: ['NoSQL'],
  },
  {
    id: 'db-nosq-2',
    category: 'databases',
    subcategory: 'nosql',
    difficulty: 'junior',
    title: 'Чем key-value (Redis) отличается от relational DB?',
    answer:
      'Redis — in-memory, структуры (string, hash, zset), TTL, pub/sub. Для кэша, сессий, rate limit. Не primary store для критичных данных без persistence strategy.',
    tags: ['Redis'],
  },
  // —— Networks ——
  {
    id: 'net-http-1',
    category: 'networks',
    subcategory: 'http',
    difficulty: 'junior',
    title: 'Коды 401, 403, 404, 429 — в чём разница?',
    answer:
      '401 — не аутентифицирован. 403 — аутентифицирован, но запрещено. 404 — ресурс не найден (не раскрывай лишнее). 429 — rate limit. 5xx — сервер; различай retryable.',
    tags: ['HTTP'],
  },
  {
    id: 'net-http-2',
    category: 'networks',
    subcategory: 'http',
    difficulty: 'middle',
    title: 'Идемпотентность методов HTTP',
    answer:
      'GET, PUT, DELETE — повтор безопасен. POST создаёт новые сущности. PATCH зависит от семантики. Важно для идемпотентных ключей платежей и retry middleware.',
    tags: ['HTTP'],
  },
  {
    id: 'net-tls-1',
    category: 'networks',
    subcategory: 'tls',
    difficulty: 'middle',
    title: 'Что происходит при TLS handshake?',
    answer:
      'Согласование версии/шифров, сертификат сервера, обмен ключами, symmetric session key. HTTPS = HTTP поверх TLS. mTLS — взаимная аутентификация сервисов.',
    tags: ['TLS'],
  },
  {
    id: 'net-tls-2',
    category: 'networks',
    subcategory: 'tls',
    difficulty: 'junior',
    title: 'Зачем нужен HSTS?',
    answer:
      'Заголовок Strict-Transport-Security заставляет браузер всегда использовать HTTPS, снижает downgrade и sslstrip. preload list для первого визита — осторожно с поддоменами.',
    tags: ['HTTPS'],
  },
  // —— DevOps ——
  {
    id: 'do-k8s-1',
    category: 'devops',
    subcategory: 'kubernetes',
    difficulty: 'middle',
    title: 'Pod, Deployment и Service в Kubernetes',
    answer:
      'Pod — минимальная единица с контейнерами. Deployment управляет репликами и rolling update. Service — стабильный ClusterIP/LoadBalancer к pods по label selector. Ingress — L7 маршрутизация.',
    tags: ['Kubernetes'],
  },
  {
    id: 'do-k8s-2',
    category: 'devops',
    subcategory: 'kubernetes',
    difficulty: 'senior',
    title: 'requests vs limits у контейнера',
    answer:
      'requests — планировщик резервирует на ноде. limits — жёсткий потолок CPU/memory; OOMKill при превышении memory limit. Не ставь limits без requests; QoS классы влияют на eviction.',
    tags: ['Kubernetes'],
  },
  {
    id: 'do-mon-1',
    category: 'devops',
    subcategory: 'monitoring',
    difficulty: 'middle',
    title: 'Метрики, логи и трейсы — зачем три столпа?',
    answer:
      'Метрики — агрегаты и алерты (Prometheus). Логи — контекст события (Loki/ELK). Трейсы — путь запроса через сервисы (OpenTelemetry/Jaeger). Корреляция через trace_id в логах.',
    tags: ['observability'],
  },
  {
    id: 'do-mon-2',
    category: 'devops',
    subcategory: 'monitoring',
    difficulty: 'junior',
    title: 'Что такое SLI, SLO и SLA?',
    answer:
      'SLI — измеряемый индикатор (latency p99). SLO — цель (99.9% < 300ms). SLA — контракт с последствиями. Error budget связывает SLO с темпом релизов.',
    tags: ['SRE'],
  },
  {
    id: 'do-iac-1',
    category: 'devops',
    subcategory: 'iac',
    difficulty: 'middle',
    title: 'Зачем Terraform вместо ручной настройки в облаке?',
    answer:
      'Декларативное описание инфраструктуры, plan/apply, state, code review. Идемпотентность и drift detection. Храни state удалённо с locking; секреты — не в git.',
    tags: ['Terraform'],
  },
  {
    id: 'do-iac-2',
    category: 'devops',
    subcategory: 'iac',
    difficulty: 'junior',
    title: 'Чем Ansible отличается от Terraform?',
    answer:
      'Terraform — провижининг облачных ресурсов. Ansible — конфигурация ОС и приложений по SSH, ad-hoc и playbooks. Часто вместе: Terraform создаёт VM, Ansible настраивает.',
    tags: ['IaC'],
  },
  // —— Security ——
  {
    id: 'sc-crypto-1',
    category: 'security',
    subcategory: 'crypto',
    difficulty: 'middle',
    title: 'Соль и pepper при хешировании паролей',
    answer:
      'Соль уникальна на пользователя — против rainbow tables. Pepper — секрет на сервере, не в БД. Медленные хеши bcrypt/Argon2. Не изобретай криптографию.',
    tags: ['crypto'],
  },
  {
    id: 'sc-crypto-2',
    category: 'security',
    subcategory: 'crypto',
    difficulty: 'senior',
    title: 'Чем hashing отличается от encryption?',
    answer:
      'Хеш односторонний (пароли, integrity). Шифрование обратимо с ключом (данные at rest). Подпись — асимметрия для целостности и автора. Выбирай алгоритм под угрозу.',
    tags: ['crypto'],
  },
  {
    id: 'sc-owasp-2',
    category: 'security',
    subcategory: 'owasp',
    difficulty: 'middle',
    title: 'XSS: stored, reflected, DOM',
    answer:
      'Внедрение JS в страницу. Защита: escape output, CSP, HttpOnly cookies, sanitize HTML (DOMPurify). Не доверяй innerHTML с пользовательским вводом.',
    tags: ['OWASP', 'XSS'],
  },
  {
    id: 'sc-web-1',
    category: 'security',
    subcategory: 'web_sec',
    difficulty: 'middle',
    title: 'CSRF и как защититься',
    answer:
      'Браузер автоматически шлёт cookies; атакующий сайт инициирует запрос от жертвы. SameSite cookies, CSRF token, проверка Origin/Referer. Для API — не cookie auth без защиты.',
    tags: ['CSRF'],
  },
  {
    id: 'sc-web-2',
    category: 'security',
    subcategory: 'web_sec',
    difficulty: 'junior',
    title: 'Зачем Content-Security-Policy (CSP)?',
    answer:
      'Ограничивает источники script/style/img — mitigates XSS. nonce/hash для inline. Начни с report-only, смотри нарушения. Жёсткий CSP ломает старый inline JS.',
    tags: ['CSP'],
  },
  {
    id: 'sc-auth-1',
    category: 'security',
    subcategory: 'auth',
    difficulty: 'middle',
    title: 'OAuth2: authorization code flow',
    answer:
      'Клиент редиректит на IdP, пользователь логинится, code обменивается на token на backend (PKCE для public clients). Не храни client_secret в SPA. Refresh ротация.',
    tags: ['OAuth'],
  },
  // —— Algorithms ——
  {
    id: 'alg-str-1',
    category: 'algorithms',
    subcategory: 'structures',
    difficulty: 'junior',
    title: 'Массив vs связный список',
    answer:
      'Массив — O(1) index access, дорогая вставка в середину. Список — O(1) вставка при известном узле, O(n) поиск. Динамический массив амортизирует resize.',
    tags: ['structures'],
  },
  {
    id: 'alg-str-2',
    category: 'algorithms',
    subcategory: 'structures',
    difficulty: 'middle',
    title: 'Когда нужна куча (heap)?',
    answer:
      'Priority queue: k largest, merge k lists, Dijkstra. Max-heap за O(log n) insert/extract. В JS — обычно имплементируют или используют библиотеку; на собесе опиши sift up/down.',
    tags: ['heap'],
  },
  {
    id: 'alg-sort-1',
    category: 'algorithms',
    subcategory: 'sorting',
    difficulty: 'middle',
    title: 'Сложность merge sort и quick sort',
    answer:
      'Merge стабильный O(n log n) всегда, O(n) память. Quick средний O(n log n), худший O(n²) без pivot strategy; in-place. Tim sort в Python/Java — гибрид.',
    tags: ['sorting'],
  },
  {
    id: 'alg-sort-2',
    category: 'algorithms',
    subcategory: 'sorting',
    difficulty: 'junior',
    title: 'Когда достаточно counting sort?',
    answer:
      'Маленький диапазон целых ключей: O(n+k). Не для general case. Bucket sort для равномерно распределённых float.',
    tags: ['sorting'],
  },
  {
    id: 'alg-dp-1',
    category: 'algorithms',
    subcategory: 'dp',
    difficulty: 'middle',
    title: 'Признаки задачи на динамическое программирование',
    answer:
      'Оптимальная подструктура + перекрывающиеся подзадачи. Мемоизация top-down или таблица bottom-up. Примеры: knapsack, LCS, edit distance. Сначала brute + memo.',
    tags: ['DP'],
  },
  {
    id: 'alg-dp-2',
    category: 'algorithms',
    subcategory: 'dp',
    difficulty: 'senior',
    title: '1D vs 2D DP — примеры',
    answer:
      '1D: climb stairs, house robber. 2D: grid paths, два массива. Сжатие 2D в 1D если зависим только от предыдущей строки — экономия памяти.',
    tags: ['DP'],
  },
  // —— System Design ——
  {
    id: 'sd-cache-1',
    category: 'system_design',
    subcategory: 'cache',
    difficulty: 'middle',
    title: 'Cache-aside vs write-through',
    answer:
      'Cache-aside: app читает кэш, on miss — БД и запись в кэш. Write-through пишет в кэш и БД вместе. Инвалидация vs TTL; stampede — lock или jitter.',
    tags: ['cache'],
  },
  {
    id: 'sd-cache-2',
    category: 'system_design',
    subcategory: 'cache',
    difficulty: 'senior',
    title: 'Проблема cache stampede',
    answer:
      'Много запросов одновременно промахнулись и бьют в БД. Решения: per-key mutex, early recompute, probabilistic refresh, CDN stale-while-revalidate.',
    tags: ['cache'],
  },
  {
    id: 'sd-st-1',
    category: 'system_design',
    subcategory: 'storage',
    difficulty: 'middle',
    title: 'SQL vs NoSQL в system design interview',
    answer:
      'SQL — ACID, связи, отчёты. NoSQL — scale-out, гибкая схема, специализация (time-series, graph). Часто polyglot persistence. Обоснуй доступ patterns и consistency.',
    tags: ['storage'],
  },
  {
    id: 'sd-st-2',
    category: 'system_design',
    subcategory: 'storage',
    difficulty: 'senior',
    title: 'Шардирование БД — hash vs range',
    answer:
      'Hash равномернее, сложнее range queries. Range — соседние ключи вместе, hot shard риск. Resharding и routing layer; UUID vs snowflake для ключей.',
    tags: ['sharding'],
  },
  {
    id: 'sd-rel-1',
    category: 'system_design',
    subcategory: 'reliability',
    difficulty: 'middle',
    title: 'Circuit breaker pattern',
    answer:
      'При ошибках downstream переход в open — быстрый fail; half-open пробует восстановление. Защита от каскадов. Используй с timeout и bulkhead.',
    tags: ['resilience'],
  },
  {
    id: 'sd-rel-2',
    category: 'system_design',
    subcategory: 'reliability',
    difficulty: 'senior',
    title: 'CAP theorem на практике',
    answer:
      'При partition выбираешь consistency или availability. CP — согласованные чтения с задержкой. AP — eventual consistency (DNS, соцлента). PACELC расширяет для нормального режима.',
    tags: ['distributed'],
  },
  // —— Frontend: новые подкатегории ——
  {
    id: 'fe-a11y-1',
    category: 'frontend',
    subcategory: 'accessibility',
    difficulty: 'junior',
    title: 'Зачем нужны ARIA-роли, если есть семантический HTML?',
    answer:
      'Семантика предпочтительна: button, nav, main. ARIA дополняет кастомные виджеты и исправляет легаси (aria-label, aria-expanded). Правило: не дублируй роль там, где есть нативный тег.',
    tags: ['a11y'],
  },
  {
    id: 'fe-a11y-2',
    category: 'frontend',
    subcategory: 'accessibility',
    difficulty: 'middle',
    title: 'Контраст и фокус с клавиатуры',
    answer:
      'WCAG AA — контраст 4.5:1 для текста. Видимый focus ring, порядок tab, skip links. Не отключай outline без замены. Тест: только клавиатура + VoiceOver.',
    tags: ['a11y', 'WCAG'],
  },
  {
    id: 'fe-perf-1',
    category: 'frontend',
    subcategory: 'performance',
    difficulty: 'middle',
    title: 'Что такое Core Web Vitals?',
    answer:
      'LCP — загрузка главного контента. INP — отзывчивость. CLS — стабильность вёрстки. Оптимизация: приоритет hero, размеры изображений, не блокировать main thread.',
    tags: ['performance'],
  },
  {
    id: 'fe-perf-2',
    category: 'frontend',
    subcategory: 'performance',
    difficulty: 'senior',
    title: 'Code splitting и lazy loading',
    answer:
      'Динамический import() — отдельные чанки, подгрузка по маршруту или interaction. Preload/prefetch для критичных ресурсов. Баланс: не дробить слишком мелко — overhead HTTP.',
    tags: ['performance'],
  },
  {
    id: 'fe-tst-1',
    category: 'frontend',
    subcategory: 'testing',
    difficulty: 'junior',
    title: 'Пирамида тестирования на фронте',
    answer:
      'Много unit (Vitest/Jest), меньше integration, мало e2e (Playwright/Cypress). Unit — чистые функции и хуки с mock. E2E дорогие — критичные сценарии checkout/login.',
    tags: ['testing'],
  },
  {
    id: 'fe-tst-2',
    category: 'frontend',
    subcategory: 'testing',
    difficulty: 'middle',
    title: 'Чем testing-library отличается от тестов implementation details?',
    answer:
      'Ищи элементы как пользователь: role, label, text. Не тестируй внутренний state компонента. Устойчивее к рефакторингу. getByRole предпочтительнее querySelector.',
    tags: ['testing-library'],
  },
  {
    id: 'fe-tool-1',
    category: 'frontend',
    subcategory: 'tooling',
    difficulty: 'junior',
    title: 'Зачем bundler (Vite/Webpack)?',
    answer:
      'Сборка модулей, tree-shaking, транспиляция, ассеты. Vite — dev на ESM + esbuild, prod Rollup. HMR ускоряет разработку. env variables через import.meta / DefinePlugin.',
    tags: ['Vite'],
  },
  {
    id: 'fe-tool-2',
    category: 'frontend',
    subcategory: 'tooling',
    difficulty: 'middle',
    title: 'Babel vs TypeScript compiler',
    answer:
      'tsc может только transpile (noEmit) или check types отдельно. Babel — плагины и полифиллы без типов. Часто tsc check + esbuild/Babel на build для скорости.',
    tags: ['tooling'],
  },
  {
    id: 'fe-br-2',
    category: 'frontend',
    subcategory: 'browser',
    difficulty: 'middle',
    title: 'localStorage vs sessionStorage vs cookies',
    answer:
      'localStorage — persist, ~5MB, same-origin. sessionStorage — до закрытия вкладки. Cookies — отправляются на сервер, HttpOnly/SameSite для безопасности. Не храни JWT в localStorage при XSS-риске.',
    tags: ['browser', 'storage'],
  },
];