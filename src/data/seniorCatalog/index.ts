import type { Question } from '../../types';

/**
 * Senior-вопросы и короткие практические кейсы.
 * Не попадают в статический каталог ученика: публикация только через админку.
 */
export const SENIOR_CATALOG_QUESTIONS: Question[] = [
  {
    id: 'sr-basics-git-001',
    category: 'basics',
    subcategory: 'git',
    difficulty: 'senior',
    title: 'Что выведет команда и в каком состоянии окажется ветка?\n\n```bash\ngit checkout main\ngit merge --no-ff feature\n```\n\nНа `feature` есть 2 коммита, `main` ушёл вперёд на 1 коммит.',
    answer:
      'Будет merge-коммит с двумя родителями: fast-forward невозможен, потому что истории разошлись, а `--no-ff` и так запрещает перемотку. `main` получит новый коммит, рабочая копия останется чистой, если нет конфликтов. Если конфликты есть, merge остановится, индекс будет в состоянии unmerged, пока их не разрешат и не сделают `git commit`.',
    tags: ['git', 'merge', 'практика'],
  },
  {
    id: 'sr-basics-cs-001',
    category: 'basics',
    subcategory: 'cs',
    difficulty: 'senior',
    title: 'Найдите баг в оценке сложности:\n\n```js\nfunction hasPair(nums, target) {\n  const seen = [];\n  for (const n of nums) {\n    if (seen.includes(target - n)) return true;\n    seen.push(n);\n  }\n  return false;\n}\n```\n\nАвтор утверждает, что алгоритм линейный.',
    answer:
      '`Array.includes` на каждом шаге сканирует уже просмотренные элементы, поэтому худший случай O(n²), а не O(n). Для линейного решения нужен `Set` или объект: проверка и вставка за амортизированное O(1). Память останется O(n).',
    tags: ['complexity', 'bug', 'javascript'],
  },
  {
    id: 'sr-basics-os-001',
    category: 'basics',
    subcategory: 'os',
    difficulty: 'senior',
    title: 'Спроектируйте решение: Node.js API иногда «замирает» на 200–400 мс при пиках. Как отличить блокировку event loop от нехватки CPU или GC и что проверить в первую очередь?',
    answer:
      'Сначала снимите метрики: event loop lag, CPU, heap/GC pause, latency p95/p99. Если lag растёт при нормальном CPU — ищите синхронный код, JSON огромного размера, crypto без worker. Если CPU упирается в 100% — профилируйте горячие функции и масштабируйте процессы. Если пилообразный heap и паузы GC — уменьшите аллокации и проверьте утечки. Не лечите всё увеличением инстансов, пока не ясна причина.',
    tags: ['nodejs', 'event-loop', 'performance'],
  },
  {
    id: 'sr-fe-js-001',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'senior',
    title: 'Что выведет код?\n\n```js\nconsole.log(typeof null);\nconsole.log([] == false);\nconsole.log([] === false);\n```',
    answer:
      '`typeof null` даёт `"object"` — историческая ошибка языка. `[] == false` истинно: массив приводится к `""`, затем к `0`, `false` тоже к `0`. `[] === false` ложно, потому что строгое сравнение не делает приведение типов. На собеседовании важно сказать, что в проде лучше не опираться на `==`.',
    tags: ['javascript', 'coercion', 'что-выведет'],
  },
  {
    id: 'sr-fe-js-002',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'senior',
    title: 'Найдите баг:\n\n```js\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}\n```\n\nОжидали 0 1 2.',
    answer:
      'Выведется `3 3 3`: `var` имеет функциональную область видимости, к моменту колбэков цикл уже закончен и `i === 3`. Исправление: `let i`, либо IIFE/bind, либо `setTimeout` с параметром. Это классика замыкания и очереди макрозадач.',
    tags: ['javascript', 'closure', 'bug'],
  },
  {
    id: 'sr-fe-react-001',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'react',
    difficulty: 'senior',
    title: 'Найдите баг в React:\n\n```jsx\nfunction List({ items }) {\n  const [q, setQ] = useState(\'\');\n  const filtered = items.filter((x) => x.name.includes(q));\n  useEffect(() => {\n    document.title = `Найдено ${filtered.length}`;\n  });\n  return filtered.map((x) => <Row key={x.id} item={x} />);\n}\n```',
    answer:
      'Эффект без массива зависимостей запускается после каждого рендера и пишет в `document.title` даже когда длина не менялась. Нужно `[filtered.length]` или вычислять заголовок без эффекта, если это возможно. Дополнительно `includes` чувствителен к регистру — для поиска обычно нормализуют строку. Ключи `x.id` здесь корректны, если id стабильны.',
    tags: ['react', 'hooks', 'bug'],
  },
  {
    id: 'sr-fe-perf-001',
    category: 'frontend',
    subcategory: 'performance',
    difficulty: 'senior',
    title: 'Спроектируйте решение: список из 10 000 карточек тормозит скролл на среднем Android. Какие шаги вы сделаете до виртуализации и после?',
    answer:
      'Сначала измерьте: FPS, long tasks, размер DOM, лишние ререндеры. Уберите тяжёлые эффекты, картинки без размеров, анонимные колбэки в каждом ряду. Затем пагинация или windowing/virtual list, мемоизация рядов, `content-visibility`. Проверьте, что поиск не фильтрует весь массив на каждый символ без debounce. Виртуализация — не первый шаг, если тормозит сам ряд.',
    tags: ['performance', 'lists', 'mobile'],
  },
  {
    id: 'sr-be-api-001',
    category: 'backend',
    subcategory: 'http_api',
    difficulty: 'senior',
    title: `Что вернёт API и где ошибка проектирования?\n\n\`\`\`http\nPOST /orders\nIdempotency-Key: abc\n\n{ "sku": "A1", "qty": 1 }\n\`\`\`\n\nКлиент повторил тот же запрос после таймаута, сервер создал второй заказ.`,
    answer:
      'Повтор безопасного с точки зрения клиента POST без идемпотентности создаёт дубликат. Нужно хранить ключ идемпотентности вместе с результатом первого успешного ответа и на повтор возвращать тот же заказ. Ключ должен быть уникален в рамках пользователя/клиента и иметь TTL. Таймаут не означает, что первый запрос не выполнился.',
    tags: ['api', 'idempotency', 'http'],
  },
  {
    id: 'sr-be-conc-001',
    category: 'backend',
    subcategory: 'concurrency',
    difficulty: 'senior',
    title: 'Найдите баг:\n\n```ts\nlet balance = 100;\nasync function withdraw(amount: number) {\n  if (balance >= amount) {\n    await delay(10);\n    balance -= amount;\n    return true;\n  }\n  return false;\n}\n```\n\nДва параллельных `withdraw(80)` иногда оба успешны.',
    answer:
      'Между проверкой и списанием есть окно гонки: оба вызова видят `balance === 100`. Нужна атомарность: мьютекс, очередь на счёт, либо транзакция в БД с `UPDATE ... WHERE balance >= amount` и проверкой числа обновлённых строк. In-memory флаг без сериализации не спасает.',
    tags: ['race', 'concurrency', 'bug'],
  },
  {
    id: 'sr-be-auth-001',
    category: 'backend',
    subcategory: 'auth',
    difficulty: 'senior',
    title: 'Спроектируйте решение: access token живёт 15 минут, refresh — 30 дней. Как сделать logout на всех устройствах и не хранить refresh в localStorage без нужды?',
    answer:
      'Refresh храните httpOnly Secure cookie или в серверном store с rotation: каждый refresh выдаёт новый токен и инвалидирует старый. Logout на всех устройствах — увеличить token version пользователя или удалить семейство refresh-сессий. Access остаётся короткоживущим JWT. Не кладите refresh в localStorage из-за XSS. Нужны reuse detection и привязка сессии к устройству по желанию.',
    tags: ['auth', 'jwt', 'refresh'],
  },
  {
    id: 'sr-db-sql-001',
    category: 'databases',
    subcategory: 'sql',
    difficulty: 'senior',
    title: 'Что выведет запрос и в чём ловушка?\n\n```sql\nSELECT user_id, COUNT(*)\nFROM orders\nWHERE status = \'paid\'\nGROUP BY user_id\nHAVING COUNT(*) > 3;\n```\n\nВ таблице 1 млн строк, индекса по `(status, user_id)` нет.',
    answer:
      'Запрос вернёт пользователей с более чем тремя оплаченными заказами. Ловушка — полный скан и агрегация на большой таблице. Нужен составной индекс, начинающийся с фильтра `status`, затем `user_id`, либо частичный индекс `WHERE status = \'paid\'`. `HAVING` фильтрует уже после группировки, это не замена `WHERE`.',
    tags: ['sql', 'index', 'что-выведет'],
  },
  {
    id: 'sr-db-tx-001',
    category: 'databases',
    subcategory: 'transactions',
    difficulty: 'senior',
    title: 'Найдите баг изоляции: два кассира одновременно читают остаток 1, оба продают последнюю единицу, оба коммитят успешно. Уровень по умолчанию — READ COMMITTED.',
    answer:
      'Это lost update / write skew в зависимости от схемы. READ COMMITTED не защищает от повторного чтения «остаток ещё есть». Нужен `SELECT ... FOR UPDATE`, оптимистичная версия строки, либо `UPDATE stock SET qty = qty - 1 WHERE id = $1 AND qty > 0` и проверка rowcount. Повышение до SERIALIZABLE возможно, но дороже и требует ретраев.',
    tags: ['transactions', 'isolation', 'bug'],
  },
  {
    id: 'sr-db-idx-001',
    category: 'databases',
    subcategory: 'indexes',
    difficulty: 'senior',
    title: 'Спроектируйте решение: поиск заказов `WHERE tenant_id = $1 AND created_at > $2 ORDER BY created_at DESC LIMIT 20` стал медленным после роста таблицы.',
    answer:
      'Нужен составной индекс `(tenant_id, created_at DESC)` — равенство первым, диапазон и сортировка следом. Проверьте EXPLAIN: Index Scan vs Seq Scan, лишнюю сортировку, bloat. Не индексируйте все колонки подряд. Для мультитенантности иногда полезен partial index, если часть арендаторов горячие. Пагинация лучше keyset (`created_at, id`), а не большой OFFSET.',
    tags: ['indexes', 'postgres', 'explain'],
  },
  {
    id: 'sr-nw-http-001',
    category: 'networks',
    subcategory: 'http',
    difficulty: 'senior',
    title: 'Что произойдёт?\n\n```http\nGET /api/profile HTTP/1.1\nHost: app.example\nAuthorization: Bearer ...\n```\n\nОтвет `200` с `Cache-Control: public, max-age=60`. Перед CDN стоит общий кэш.',
    answer:
      'Публичный кэш может сохранить персональный профиль и отдать его другому пользователю. Для авторизованных ответов нужен `Cache-Control: private, no-store` или хотя бы `private`. `Vary: Authorization` не всегда спасает на практике. CDN не должен кэшировать ответы с секретами и персональными данными.',
    tags: ['http', 'cache', 'security'],
  },
  {
    id: 'sr-nw-tls-001',
    category: 'networks',
    subcategory: 'tls',
    difficulty: 'senior',
    title: 'Найдите баг: мобильный клиент ходит на API по HTTPS, но разработчик отключил проверку сертификата «чтобы работало на staging». Почему это нельзя оставлять даже за feature flag в релизе?',
    answer:
      'Отключение проверки TLS открывает MITM: можно подменить API, украсть токены и прогресс. Staging должен иметь валидный сертификат или отдельный debug-build, который не попадает в стор. Pinning — отдельная мера, но базовая проверка цепочки обязательна. Feature flag на клиенте легко включить ошибочно или через взлом конфига.',
    tags: ['tls', 'mitm', 'mobile'],
  },
  {
    id: 'sr-nw-dns-001',
    category: 'networks',
    subcategory: 'dns',
    difficulty: 'senior',
    title: 'Спроектируйте решение: после смены IP API часть пользователей ещё час ходят на старый сервер. Как уменьшить окно и что проверить в DNS и клиентах?',
    answer:
      'Снизьте TTL заранее, дождитесь старого TTL, затем переключите запись. Держите старый инстанс живым на время окна. Проверьте, что клиенты не кэшируют DNS дольше TTL, а HTTP keep-alive не держит соединения к старому IP бесконечно. Для критичных переключений используйте балансировщик или anycast, а не ручную смену A-записи в день релиза.',
    tags: ['dns', 'ttl', 'migration'],
  },
  {
    id: 'sr-do-k8s-001',
    category: 'devops',
    subcategory: 'kubernetes',
    difficulty: 'senior',
    title: 'Найдите баг в манифесте: Pod рестартует, хотя процесс внутри жив.\n\n```yaml\nlivenessProbe:\n  httpGet: { path: /health, port: 3000 }\n  periodSeconds: 2\n  timeoutSeconds: 1\nreadinessProbe:\n  httpGet: { path: /health, port: 3000 }\n```\n\n`/health` ходит в PostgreSQL и иногда отвечает 800 мс.',
    answer:
      'Liveness использует тот же тяжёлый `/health`, что и readiness. При медленной БД kubelet убивает ещё живой процесс. Liveness должен проверять, что процесс не завис, без внешних зависимостей. Readiness может проверять БД, но с разумным timeout. Слишком агрессивный period/timeout усиливает каскад рестартов.',
    tags: ['kubernetes', 'probes', 'bug'],
  },
  {
    id: 'sr-do-ci-001',
    category: 'devops',
    subcategory: 'ci_cd',
    difficulty: 'senior',
    title: 'Спроектируйте решение: пайплайн деплоит на прод каждый merge в main, иногда выкатывая сломанную миграцию. Как разделить выкладку кода и схемы?',
    answer:
      'Миграции должны быть обратно совместимы: сначала expand (новые колонки nullable), затем код, потом contract. Деплой схемы — отдельный шаг с бэкапом и проверкой. На проде запретите destructive migrate без ручного approve. Feature flags позволяют выкатить код выключенным. Откат приложения не должен требовать отката необратимой миграции.',
    tags: ['ci', 'migrations', 'deploy'],
  },
  {
    id: 'sr-do-docker-001',
    category: 'devops',
    subcategory: 'docker',
    difficulty: 'senior',
    title: `Что выведет сборка и почему образ раздувается?\n\n\`\`\`dockerfile\nFROM node:20\nCOPY . .\nRUN npm install\nRUN npm run build\nCMD ["node", "dist/main.js"]\n\`\`\``,
    answer:
      'Образ содержит исходники, devDependencies и кэш npm. `COPY . .` до install ломает кэш слоёв при любом изменении файла. Нужны multi-stage: deps → build → runtime только с prod-зависимостями и `dist`. Добавьте `.dockerignore`, non-root user и фиксируйте lockfile через `npm ci`.',
    tags: ['docker', 'image', 'что-выведет'],
  },
  {
    id: 'sr-vc-arch-001',
    category: 'vibe_coder',
    subcategory: 'architecture_perf',
    difficulty: 'senior',
    title: 'Спроектируйте решение: агент предлагает «переписать модуль на микросервисы», хотя команда из двух человек и один репозиторий. Как ответить и какие критерии оставить?',
    answer:
      'Сначала измерьте боль: независимый деплой, изоляция нагрузки, разные SLA. Для маленькой команды чаще достаточно модульного монолита с чёткими границами. Микросервисы добавляют сеть, трассировку, версии контрактов и операционку. Попросите агента сравнить стоимость владения, а не только «чистоту» схемы. Решение принимайте по ограничениям продукта, не по моде.',
    tags: ['architecture', 'agents', 'tradeoff'],
  },
  {
    id: 'sr-vc-sec-001',
    category: 'vibe_coder',
    subcategory: 'security',
    difficulty: 'senior',
    title: 'Найдите баг в промпте агенту: «вот .env продакшена, почини оплату». Какие конкретные риски и как поставить задачу безопасно?',
    answer:
      'Секреты попадут в логи, историю чата, сторонние модели и возможный коммит. Нужны фиктивные ключи, secret manager, redaction и запрет вставлять prod credentials. Задачу формулируйте через симптомы, логи без секретов и контракт API. После фикса — ротация скомпрометированных ключей, если они уже светились.',
    tags: ['secrets', 'prompt', 'security'],
  },
  {
    id: 'sr-vc-agent-001',
    category: 'vibe_coder',
    subcategory: 'advanced_agents',
    difficulty: 'senior',
    title: 'Что произойдёт, если два агента параллельно правят один файл без блокировки и оба делают commit?',
    answer:
      'Получите гонку: второй push либо отвергнется, либо затрёт чужой дифф при force. Нужны маленькие задачи, отдельные ветки, rebase и запрет force на общую ветку. Оркестратор должен сериализовать правки одного файла или дробить по модулям. После конфликта — ручное или агентное слияние с тестами, не слепой overwrite.',
    tags: ['agents', 'git', 'concurrency'],
  },
  {
    id: 'sr-sec-owasp-001',
    category: 'security',
    subcategory: 'owasp',
    difficulty: 'senior',
    title: 'Найдите баг:\n\n```ts\napp.get(\'/search\', (req, res) => {\n  const q = req.query.q;\n  db.query(`SELECT * FROM items WHERE name LIKE \'%${q}%\'`);\n});\n```',
    answer:
      'Это SQL-инъекция: пользовательская строка склеивается в запрос. Нужны параметры (`$1`) и ограничение длины. Дополнительно `SELECT *` может утечь лишние поля. Для LIKE экранируйте `%` и `_`, если это не часть намеренного шаблона. Логируйте без сырого SQL с данными пользователя.',
    tags: ['sqli', 'owasp', 'bug'],
  },
  {
    id: 'sr-sec-web-001',
    category: 'security',
    subcategory: 'web_sec',
    difficulty: 'senior',
    title: 'Что произойдёт, если SPA хранит JWT в localStorage, а на странице есть XSS через markdown ответа?',
    answer:
      'Скрипт украдёт токен и отправит его атакующему. HttpOnly cookie снижает этот риск, но требует CSRF-защиты. Параллельно нужна санитизация markdown, CSP без `unsafe-inline` для скриптов и запрет опасного HTML. XSS плюс localStorage — типичная цепочка полной компрометации сессии.',
    tags: ['xss', 'jwt', 'csp'],
  },
  {
    id: 'sr-sec-auth-001',
    category: 'security',
    subcategory: 'auth',
    difficulty: 'senior',
    title: 'Спроектируйте решение: нужно добавить вход через Google и GitHub к уже существующим email/паролю. Как связать аккаунты и не создать дубликаты?',
    answer:
      'Храните provider + subject отдельно от email. Если email от провайдера подтверждён и совпадает с существующим пользователем — связывайте после явного входа, не молча при первом клике с чужой почтой. Неподтверждённый email нельзя считать доказательством владения. Пароль может отсутствовать у OAuth-only аккаунта. Всегда проверяйте state и redirect URI.',
    tags: ['oauth', 'account-linking', 'auth'],
  },
  {
    id: 'sr-al-comp-001',
    category: 'algorithms',
    subcategory: 'complexity',
    difficulty: 'senior',
    title: 'Что выведет оценка сложности?\n\n```js\nfunction f(n) {\n  let c = 0;\n  for (let i = 1; i < n; i *= 2) {\n    for (let j = 0; j < n; j++) c++;\n  }\n  return c;\n}\n```',
    answer:
      'Внешний цикл выполняется Θ(log n) раз, внутренний — n шагов, итог Θ(n log n). Частая ошибка — сказать O(n²), глядя на два цикла, или O(n), игнорируя внутренний проход. Память O(1).',
    tags: ['bigo', 'loops', 'что-выведет'],
  },
  {
    id: 'sr-al-graph-001',
    category: 'algorithms',
    subcategory: 'graphs',
    difficulty: 'senior',
    title: 'Найдите баг: обход графа зависимостей модулей иногда зависает.\n\n```js\nfunction dfs(node, graph, seen) {\n  seen.add(node);\n  for (const next of graph[node] ?? []) dfs(next, graph, seen);\n}\n```\n\nВ графе есть цикл A → B → A.',
    answer:
      '`seen` добавляется, но перед рекурсией нет проверки `if (seen.has(next)) return`. На цикле получится бесконечная рекурсия или stack overflow. Для обнаружения цикла нужен цвет/стек пути, а не только visited. Для топологической сортировки цикл — ошибка сборки, её надо явно репортить.',
    tags: ['graphs', 'dfs', 'bug'],
  },
  {
    id: 'sr-al-dp-001',
    category: 'algorithms',
    subcategory: 'dp',
    difficulty: 'senior',
    title: 'Спроектируйте решение: нужно посчитать число способов набрать сумму монетами 1, 3, 4. Порядок не важен. Какой инвариант DP и почему жадный алгоритм здесь врёт?',
    answer:
      'Это unbounded knapsack / coin change combinations: `dp[x] += dp[x - coin]` в цикле по монетам снаружи, чтобы не считать перестановки. Жадный «бери самую крупную» для 6 даёт 4+1+1, хотя 3+3 короче по числу монет в другой постановке, а для числа комбинаций жадность вообще не про количество способов. Сложность O(amount * coins).',
    tags: ['dp', 'coins', 'design'],
  },
  {
    id: 'sr-sd-cache-001',
    category: 'system_design',
    subcategory: 'cache',
    difficulty: 'senior',
    title: 'Найдите баг: после обновления профиля пользователь видит старое имя ещё несколько минут. Кэш Redis с TTL 10 минут, инвалидации нет.',
    answer:
      'TTL без инвалидации даёт stale read. На запись нужно удалять или обновлять ключ, либо писать version. Для профиля обычно cache-aside: read miss → БД → set; write → DB + delete. Учитывайте гонку: поздний fill после delete. Для критичных данных можно читать из БД сразу после своей записи.',
    tags: ['cache', 'consistency', 'bug'],
  },
  {
    id: 'sr-sd-scale-001',
    category: 'system_design',
    subcategory: 'scaling',
    difficulty: 'senior',
    title: 'Спроектируйте решение: мини-экзамен и каталог читают 50k RPS, запись прогресса — 2k RPS. Как разделить чтение и запись без потери свежести для самого ученика?',
    answer:
      'Каталог можно кэшировать агрессивно: он меняется редко, инвалидация по публикации из админки. Прогресс — per-user, шардирование по userId, запись в основную БД, чтение своих данных с primary или session consistency. Чужие агрегаты могут быть eventually consistent. Не кладите персональный прогресс в общий CDN.',
    tags: ['scaling', 'cache', 'consistency'],
  },
  {
    id: 'sr-sd-rel-001',
    category: 'system_design',
    subcategory: 'reliability',
    difficulty: 'senior',
    title: 'Что произойдёт при cold start бесплатного Render API, если фронт ставит fetch timeout 3 секунды без повтора?',
    answer:
      'Первый запрос после сна часто длится десятки секунд, клиент оборвёт его и покажет ложную ошибку «нет сети». Нужны больший timeout, индикатор «сервер просыпается», повтор с backoff и кэш последней успешной копии каталога. Health-check можно дергать заранее, но UX должен переживать долгий первый ответ.',
    tags: ['reliability', 'timeout', 'render'],
  },
];
