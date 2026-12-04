import type { Question } from '../types';
import { FRAMEWORK_QUESTIONS } from './frameworkQuestions';
import { SUBCATEGORY_QUESTIONS } from './subcategoryQuestions';

export const QUESTIONS: Question[] = [
  {
    id: 'ba-1',
    category: 'basics',
    subcategory: 'git',
    difficulty: 'junior',
    title: 'Для чего нужна система контроля версий (Git)?',
    answer:
      'Хранит историю изменений кода, позволяет работать в ветках, откатываться и сливать работу команды. На собеседовании упомяни commit, branch, merge/rebase и code review через pull request.',
    tags: ['Git', 'workflow'],
  },
  {
    id: 'ba-2',
    category: 'basics',
    subcategory: 'cs',
    difficulty: 'junior',
    title: 'Чем компиляция отличается от интерпретации?',
    answer:
      'Компилятор заранее переводит исходник в машинный код или байткод (C, Go, Java). Интерпретатор выполняет код построчно (классический Python, JS в рантайме). На практике многие языки гибридны (JIT, AOT).',
    tags: ['fundamentals'],
  },
  {
    id: 'fe-html-1',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'Чем отличается блочный элемент от строчного?',
    answer:
      'Блочный (div, p) занимает всю доступную ширину строки, с новой строки; можно задавать width/height и вертикальные отступы предсказуемо. Строчный (span, a) идёт в потоке текста; width/height обычно игнорируются, вертикальные margin не раздвигают строки. display меняет поведение.',
    tags: ['layout', 'semantics'],
  },
  {
    id: 'fe-html-2',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'middle',
    title: 'Зачем семантические теги (header, nav, main, article)?',
    answer:
      'Дают смысл разметке для скринридеров и SEO, упрощают стили без «div-супа». landmark-роли (main, nav) ускоряют навигацию с клавиатуры и VoiceOver. На собесе свяжи с доступностью и валидной иерархией заголовков.',
    tags: ['a11y', 'SEO'],
  },
  {
    id: 'fe-html-3',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'junior',
    title: 'Зачем `<!DOCTYPE html>` и что даёт HTML5?',
    answer:
      'DOCTYPE включает standards mode вместо quirks. HTML5 — единый doctype `<!DOCTYPE html>`, семантика, audio/video, новые input types без плагинов. На собесе: не путай с MIME и charset UTF-8 в `<meta charset="utf-8">`.',
    tags: ['HTML5'],
  },
  {
    id: 'fe-html-4',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'middle',
    title: 'Атрибуты `defer` и `async` у `<script>`',
    answer:
      '`defer` — загрузка параллельно, выполнение после разбора DOM, порядок скриптов сохраняется. `async` — выполнение сразу по готовности, порядок не гарантирован. Без атрибутов — блокирующий парсинг. Модули `type="module"` defer по умолчанию.',
    tags: ['performance', 'HTML'],
  },
  {
    id: 'fe-html-5',
    category: 'frontend',
    subcategory: 'html',
    difficulty: 'senior',
    title: '`<picture>`, `srcset` и `sizes` для изображений',
    answer:
      'srcset — список URL с дескрипторами ширины (w) или DPR (x). sizes подсказывает браузеру будущую ширину img в layout. picture — art direction: разные source по media. Цель — меньше байт и правильный кроп на мобилке (LCP).',
    tags: ['responsive', 'images'],
  },
  {
    id: 'fe-css-1',
    category: 'frontend',
    subcategory: 'css',
    difficulty: 'junior',
    title: 'Чем отличается margin от padding?',
    answer:
      'Padding — внутренний отступ внутри элемента (до border), фон заливает padding. Margin — снаружи border, схлопывается с соседними margin (вертикально). Для отступа внутри карточки — padding; для расстояния между блоками — margin или gap во flex/grid.',
    tags: ['box model'],
  },
  {
    id: 'fe-css-2',
    category: 'frontend',
    subcategory: 'css',
    difficulty: 'middle',
    title: 'Специфичность селекторов CSS',
    answer:
      'inline > ID > class/attr/pseudo-class > tag. !important перебивает, но не злоупотребляй. Порядок в файле решает при равной специфичности. На собесе: как BEM снижает войны специфичности.',
    tags: ['CSS', 'selectors'],
  },
  {
    id: 'fe-css-3',
    category: 'frontend',
    subcategory: 'css',
    difficulty: 'junior',
    title: 'Что делает `box-sizing: border-box`?',
    answer:
      'Ширина/высота включают padding и border — проще вёрстка сеток и 100% блоков. Глобально `*, *::before, *::after { box-sizing: border-box }` — норма. content-box — классическая модель, width только content.',
    tags: ['box model'],
  },
  {
    id: 'fe-css-4',
    category: 'frontend',
    subcategory: 'css',
    difficulty: 'middle',
    title: 'position: relative, absolute, fixed, sticky',
    answer:
      'absolute выходит из потока относительно ближайшего positioned предка (не static). fixed — от viewport. sticky — гибрид до порога scroll. relative часто якорь для absolute и сдвиг без выхода из потока. z-index работает только на positioned/flex/grid items.',
    tags: ['layout', 'position'],
  },
  {
    id: 'fe-css-5',
    category: 'frontend',
    subcategory: 'css',
    difficulty: 'middle',
    title: 'Каскад и наследование в CSS',
    answer:
      'Источники: user agent, author, inline. Приоритет: !important > inline > #id > .class > tag. Наследуются color, font — не margin, width. `inherit`, `initial`, `unset` и CSS variables через `var(--token)`.',
    tags: ['CSS', 'cascade'],
  },
  {
    id: 'fe-flex-1',
    category: 'frontend',
    subcategory: 'flexbox',
    difficulty: 'junior',
    title: 'Чем align-items отличается от justify-content во Flexbox?',
    answer:
      'justify-content — главная ось (обычно горизонталь в row). align-items — поперечная ось. align-self для одного item. flex-direction: column меняет оси местами. gap заменяет margin-хаки.',
    tags: ['Flexbox', 'layout'],
  },
  {
    id: 'fe-flex-2',
    category: 'frontend',
    subcategory: 'flexbox',
    difficulty: 'middle',
    title: 'flex: 1 и flex-grow / flex-shrink / flex-basis',
    answer:
      'shorthand: grow shrink basis. flex: 1 ≈ 1 1 0% — равномерное распределение. flex: 0 0 auto — фиксированный размер. min-width: 0 на flex-детях спасает от overflow текста. flex-wrap для переноса ряда.',
    tags: ['Flexbox'],
  },
  {
    id: 'fe-flex-3',
    category: 'frontend',
    subcategory: 'flexbox',
    difficulty: 'middle',
    title: 'Когда использовать Flexbox, а когда CSS Grid?',
    answer:
      'Flexbox — одномерная раскладка (ряд или колонка): навбар, выравнивание, распределение пространства. Grid — двумерная сетка: страницы, дашборды, сложные области. Часто комбинируют: grid для макета, flex внутри ячеек.',
    tags: ['Flexbox', 'Grid'],
  },
  {
    id: 'fe-grid-1',
    category: 'frontend',
    subcategory: 'grid',
    difficulty: 'junior',
    title: 'Что делает repeat() и fr в CSS Grid?',
    answer:
      'repeat(3, 1fr) — три колонки равной доли свободного места. fr делит оставшееся пространство после фиксированных треков. minmax(200px, 1fr) — гибкая, но с нижней границей. auto-fill/auto-fit для адаптивных сеток карточек.',
    tags: ['Grid', 'layout'],
  },
  {
    id: 'fe-grid-2',
    category: 'frontend',
    subcategory: 'grid',
    difficulty: 'middle',
    title: 'grid-template-areas и именованные линии',
    answer:
      'Строки из строковых литералов задают области (header, sidebar, main). Удобно для лендингов. grid-column: main-start / main-end для явных линий. На мобилке меняешь areas через media query.',
    tags: ['Grid'],
  },
  {
    id: 'fe-grid-3',
    category: 'frontend',
    subcategory: 'grid',
    difficulty: 'senior',
    title: 'Subgrid в CSS Grid',
    answer:
      'Вложенная сетка наследует линии родителя — выравнивание карточек в разных рядах. Поддержка в современных браузерах. Альтернатива — единая grid на родителе без вложенных гридов.',
    tags: ['Grid'],
  },
  {
    id: 'fe-sass-1',
    category: 'frontend',
    subcategory: 'sass',
    difficulty: 'junior',
    title: 'Зачем Sass/SCSS, если есть CSS variables?',
    answer:
      'Sass на этапе сборки: вложенность, миксины, функции, @use/@forward, loops. CSS variables — runtime и темизация в браузере. Часто вместе: SCSS собирает дизайн-токены, var(--color) в output. Sass не выполняется в браузере.',
    tags: ['Sass', 'SCSS'],
  },
  {
    id: 'fe-sass-2',
    category: 'frontend',
    subcategory: 'sass',
    difficulty: 'middle',
    title: '@mixin vs @extend в Sass',
    answer:
      '@mixin с @include — параметризуемые блоки (медиа, clearfix). @extend наследует селекторы — риск раздувания CSS и неожиданных цепочек. На собесе предпочитай mixin для утилит; extend осторожно.',
    tags: ['Sass'],
  },
  {
    id: 'fe-sass-3',
    category: 'frontend',
    subcategory: 'sass',
    difficulty: 'middle',
    title: 'Чем SCSS отличается от indented Sass?',
    answer:
      'SCSS — надмножество CSS, фигурные скобки. Indented (.sass) — без скобок и точек с запятой, реже в проектах. Оба компилируются в CSS. Модульная система @use вместо устаревшего @import.',
    tags: ['SCSS'],
  },
  {
    id: 'fe-tw-1',
    category: 'frontend',
    subcategory: 'tailwind',
    difficulty: 'junior',
    title: 'Utility-first в Tailwind — плюсы и минусы',
    answer:
      'Быстрая вёрстка классами в разметке, единая шкала spacing/color, purge неиспользуемого CSS. Минусы: шум в JSX, нужна дисциплина (@apply, компоненты). Не путай с inline styles — всё из design tokens.',
    tags: ['Tailwind'],
  },
  {
    id: 'fe-tw-2',
    category: 'frontend',
    subcategory: 'tailwind',
    difficulty: 'middle',
    title: 'Как в Tailwind настроить кастомную тему?',
    answer:
      'tailwind.config — extend colors, spacing, breakpoints. CSS variables через plugin или arbitrary values bg-[#1a1a1a]. darkMode: class для переключения темы. content paths для JIT/purge.',
    tags: ['Tailwind'],
  },
  {
    id: 'fe-rwd-1',
    category: 'frontend',
    subcategory: 'responsive',
    difficulty: 'junior',
    title: 'Mobile-first vs desktop-first в media queries',
    answer:
      'Mobile-first: базовые стили для узкого экрана, min-width добавляет слои. Меньше override. desktop-first — max-width, чаще в легаси. Единицы rem/em, clamp() для fluid typography.',
    tags: ['responsive'],
  },
  {
    id: 'fe-rwd-2',
    category: 'frontend',
    subcategory: 'responsive',
    difficulty: 'middle',
    title: 'viewport meta и 100vh на мобильных',
    answer:
      'width=device-width, initial-scale=1. 100vh на iOS ломался из‑за UI браузера — dvh/svh/lvh или JS --vh. container queries (@container) — адаптив по родителю, не только viewport.',
    tags: ['responsive', 'viewport'],
  },
  {
    id: 'fe-anim-1',
    category: 'frontend',
    subcategory: 'animations',
    difficulty: 'middle',
    title: 'transition vs @keyframes animation',
    answer:
      'transition — плавное изменение между двумя состояниями при триггере (hover, class). @keyframes — сложные многошаговые циклы. transform/opacity анимируй на GPU; избегай layout properties в анимациях.',
    tags: ['CSS', 'animation'],
  },
  {
    id: 'fe-anim-2',
    category: 'frontend',
    subcategory: 'animations',
    difficulty: 'junior',
    title: 'prefers-reduced-motion',
    answer:
      'Медиазапрос уважает настройку ОС «уменьшить движение». Отключай параллакс и автопроигрывание или замени на лёгкий fade. Обязательно для доступности alongside a11y.',
    tags: ['a11y', 'animation'],
  },
  {
    id: 'fe-1',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'junior',
    title: 'Чем отличается let, const и var?',
    answer:
      'var — функциональная область видимости и hoisting. let/const — блочная область; const нельзя переназначить ссылку (объекты при этом изменяемы). В современном JS используют let/const.',
    tags: ['JavaScript'],
  },
  {
    id: 'fe-js-1',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'junior',
    title: 'Чем `==` отличается от `===`?',
    answer:
      '`==` приводит типы (неочевидно: `[] == false`). `===` сравнивает без приведения — используй всегда, кроме редких null/undefined паттернов. `Object.is` ловит `NaN` и различает `+0`/`-0`.',
    tags: ['JavaScript'],
  },
  {
    id: 'fe-js-2',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'middle',
    title: 'Что такое замыкание (closure)?',
    answer:
      'Функция «помнит» лексическое окружение, где была создана: видит переменные внешней функции даже после её завершения. Используют для приватного состояния, колбэков, partial application. Осторожно с циклами и var — классическая ловушка на собесах.',
    tags: ['JavaScript'],
  },
  {
    id: 'fe-js-3',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'middle',
    title: 'Всплытие и погружение событий (bubbling / capturing)',
    answer:
      'capturing сверху вниз, затем target, затем bubbling снизу вверх. `addEventListener(..., { capture: true })`. `stopPropagation` режет дальнейшую фазу. Делегирование на родителе — слушай bubbling на списке вместо N обработчиков на li.',
    tags: ['DOM', 'events'],
  },
  {
    id: 'fe-js-4',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'middle',
    title: 'Promise, async/await и microtasks',
    answer:
      'then/catch/finally ставят microtasks. await приостанавливает async-функцию, не блокируя поток. Порядок: sync → microtasks → macrotasks. Promise.all vs allSettled vs race — выбор под сценарий загрузки данных.',
    tags: ['async', 'JavaScript'],
  },
  {
    id: 'fe-js-5',
    category: 'frontend',
    subcategory: 'javascript',
    difficulty: 'senior',
    title: 'Прототипы и цепочка `[[Prototype]]`',
    answer:
      'Объекты делегируют свойства прототипу. `Object.create`, классы ES6 — синтаксический сахар над prototype. `instanceof` проверяет цепочку. Не мутируй `Object.prototype`. Понимание нужно для полифиллов и наследования в легаси.',
    tags: ['JavaScript', 'OOP'],
  },
  {
    id: 'fe-ts-1',
    category: 'frontend',
    subcategory: 'typescript',
    difficulty: 'middle',
    title: 'Чем type отличается от interface в TypeScript?',
    answer:
      'Оба описывают форму объекта; interface можно дополнять (declaration merging), type — объединения (union), mapped и conditional types. Для публичного API библиотек часто interface; для unions и утилит — type. Структурная типизация одинакова.',
    tags: ['TypeScript'],
  },
  ...FRAMEWORK_QUESTIONS,
  ...SUBCATEGORY_QUESTIONS,
  {
    id: 'fe-br-1',
    category: 'frontend',
    subcategory: 'browser',
    difficulty: 'junior',
    title: 'Что такое event loop в браузере?',
    answer:
      'Один поток JS; очередь макрозадач (setTimeout, I/O) и микрозадач (promise.then). После stack пустеет — обрабатываются микрозадачи, затем отрисовка, затем следующая макрозадача. Объясняет, почему длинный sync-код блокирует UI.',
    tags: ['async', 'browser'],
  },
  {
    id: 'be-1',
    category: 'backend',
    subcategory: 'concurrency',
    difficulty: 'middle',
    title: 'В чём разница между процессом и потоком?',
    answer:
      'Процесс — отдельное адресное пространство и ресурсы ОС. Потоки одного процесса делят память и дескрипторы, но выполняются параллельно. Потоки дешевле в создании, но требуют синхронизации (мьютексы, каналы).',
    tags: ['OS', 'concurrency'],
  },
  {
    id: 'be-2',
    category: 'backend',
    subcategory: 'http_api',
    difficulty: 'senior',
    title: 'Что такое идемпотентность HTTP-методов?',
    answer:
      'Повторный идентичный запрос даёт тот же эффект на сервере. GET, PUT, DELETE — идемпотентны; POST — нет. Важно для ретраев, очередей и проектирования API.',
    tags: ['HTTP', 'API'],
  },
  {
    id: 'db-1',
    category: 'databases',
    subcategory: 'postgres',
    difficulty: 'middle',
    title: 'Объясните MVCC в PostgreSQL',
    answer:
      'Multi-Version Concurrency Control: каждая транзакция видит снимок данных на момент старта. Обновления создают новые версии строк; старые удаляются vacuum. Читатели не блокируют писателей.',
    tags: ['PostgreSQL', 'SQL'],
  },
  {
    id: 'db-2',
    category: 'databases',
    subcategory: 'indexes',
    difficulty: 'junior',
    title: 'Когда нужен индекс и когда он вредит?',
    answer:
      'Индекс ускоряет поиск и JOIN по столбцу, но замедляет INSERT/UPDATE (нужно обновлять индекс) и занимает место. Не индексируй всё подряд — смотри на частые WHERE и планы запросов.',
    tags: ['SQL', 'indexes'],
  },
  {
    id: 'net-1',
    category: 'networks',
    subcategory: 'tcp_ip',
    difficulty: 'middle',
    title: 'Чем TCP отличается от UDP?',
    answer:
      'TCP — надёжная доставка с установкой соединения, порядком пакетов и повторной передачей. UDP — без гарантий, низкая задержка (DNS, видеостримы, игры). HTTP/3 использует QUIC поверх UDP.',
    tags: ['networking'],
  },
  {
    id: 'net-2',
    category: 'networks',
    subcategory: 'dns',
    difficulty: 'junior',
    title: 'Что такое DNS и зачем нужен TTL?',
    answer:
      'DNS превращает домен в IP-адрес. TTL — время кэширования записи: меньше TTL — быстрее смена IP при миграции, больше нагрузка на DNS. На собесе свяжи с CDN и отказоустойчивостью.',
    tags: ['DNS', 'networking'],
  },
  {
    id: 'do-1',
    category: 'devops',
    subcategory: 'docker',
    difficulty: 'junior',
    title: 'Зачем нужен Docker-контейнер?',
    answer:
      'Изолирует приложение с зависимостями в образе, одинаково запускается локально и на сервере. Не полноценная VM: общий kernel хоста. На собесе добавь про image, layer cache и ограничения по ресурсам.',
    tags: ['Docker', 'containers'],
  },
  {
    id: 'do-2',
    category: 'devops',
    subcategory: 'ci_cd',
    difficulty: 'middle',
    title: 'Чем CI отличается от CD?',
    answer:
      'CI — автоматическая сборка и тесты на каждый push. CD — доставка артефакта в окружение (Continuous Delivery) или автодеплой в прод (Continuous Deployment). Цель — короткий и безопасный цикл релиза.',
    tags: ['CI/CD', 'pipeline'],
  },
  {
    id: 'vc-1',
    category: 'vibe_coder',
    subcategory: 'ai_tools',
    difficulty: 'junior',
    title: 'Что значит работать в режиме "vibe coding" и где его границы?',
    answer:
      'Это быстрый цикл: формулируешь задачу, даёшь контекст AI, получаешь черновик, затем обязательно проверяешь архитектуру, типы, тесты и UX вручную. Хорош для ускорения рутины и прототипов, но не заменяет инженерное мышление. На собеседовании подчеркни: AI ускоряет, а ответственность за качество остаётся у разработчика.',
    tags: ['AI', 'workflow'],
  },
  {
    id: 'vc-2',
    category: 'vibe_coder',
    subcategory: 'prompting',
    difficulty: 'middle',
    title: 'Как написать хороший промпт для генерации production-кода?',
    answer:
      'Нужно задать роль, цель, ограничения, стек, ожидаемый формат ответа и критерии готовности. Полезно приложить существующие файлы, интерфейсы и примеры данных. Чем меньше двусмысленности, тем меньше "магии" и лишних правок. Хороший промпт просит не просто код, а совместимость с архитектурой проекта.',
    tags: ['prompting', 'AI'],
  },
  {
    id: 'vc-3',
    category: 'vibe_coder',
    subcategory: 'context',
    difficulty: 'middle',
    title: 'Почему качество контекста важнее длины промпта?',
    answer:
      'Модель лучше работает на точных фактах: текущие типы, API-контракты, правила проекта, целевые файлы, реальные ошибки. Длинный, но размытый запрос часто рождает выдуманную архитектуру. На практике лучше дать меньше текста, но с правильными файлами, ограничениями и примерами текущего кода.',
    tags: ['context', 'architecture'],
  },
  {
    id: 'vc-4',
    category: 'vibe_coder',
    subcategory: 'automation',
    difficulty: 'senior',
    title: 'Как безопасно автоматизировать работу AI-агента в реальном проекте?',
    answer:
      'Ограничивай область изменений, требуй проверки diff, запуска typecheck/lint/tests и явного подтверждения для опасных действий. Нужны sandbox, правила проекта, audit trail и запрет на секреты в промптах. В зрелом процессе агент не "магически пушит всё подряд", а работает в рамках CI, review и политики доступа.',
    tags: ['automation', 'security', 'CI'],
  },
  {
    id: 'vc-5',
    category: 'vibe_coder',
    subcategory: 'shipping',
    difficulty: 'senior',
    title: 'Какие проверки обязательны перед релизом кода, написанного с помощью AI?',
    answer:
      'Минимум: ручной review ключевых мест, typecheck, lint, тесты, проверка edge cases, безопасность входных данных и UX на целевых устройствах. Отдельно проверь, что модель не выдумала API, не оставила dead code и не сломала существующий стиль проекта. Для backend и мобилки особенно важно проверить реальные состояния loading/error/empty, а не только happy path.',
    tags: ['release', 'quality'],
  },
  {
    id: 'sc-1',
    category: 'security',
    subcategory: 'owasp',
    difficulty: 'middle',
    title: 'Что такое SQL injection и как защититься?',
    answer:
      'Внедрение SQL через непроверенный ввод. Защита: параметризованные запросы/ORM, минимальные привилегии БД, валидация ввода. Никогда не склеивай SQL со строками из пользователя.',
    tags: ['SQL', 'OWASP'],
  },
  {
    id: 'sc-2',
    category: 'security',
    subcategory: 'crypto',
    difficulty: 'senior',
    title: 'Зачем хранить пароли через bcrypt/Argon2, а не MD5?',
    answer:
      'Нужны медленные адаптивные хеши с солью — усложняют брутфорс и rainbow tables. MD5/SHA быстрые и без соли непригодны для паролей. Добавь pepper, rate limit и MFA для чувствительных аккаунтов.',
    tags: ['auth', 'crypto'],
  },
  {
    id: 'alg-1',
    category: 'algorithms',
    subcategory: 'complexity',
    difficulty: 'middle',
    title: 'Сложность поиска в хеш-таблице',
    answer:
      'В среднем O(1) для get/insert при хорошей хеш-функции и load factor. В худшем случае O(n) при коллизиях. В собеседовании уточняй амортизированную сложность и стратегию resize.',
    tags: ['Big O', 'structures'],
  },
  {
    id: 'alg-2',
    category: 'algorithms',
    subcategory: 'graphs',
    difficulty: 'senior',
    title: 'Когда выбирать BFS, а когда DFS?',
    answer:
      'BFS — кратчайший путь в невзвешенном графе, обход по уровням. DFS — детекция циклов, топологическая сортировка, задачи «в глубину». Память: BFS O(ширина), DFS O(глубина) в рекурсии/стеке.',
    tags: ['graphs'],
  },
  {
    id: 'sd-1',
    category: 'system_design',
    subcategory: 'scaling',
    difficulty: 'middle',
    title: 'Как масштабировать read-heavy API?',
    answer:
      'Кэш (Redis/CDN), read replicas БД, денормализация и пагинация. Для горячих ключей — cache-aside с TTL и защита от stampede. Пиши про мониторинг hit rate и консистентность кэша.',
    tags: ['scaling', 'cache'],
  },
  {
    id: 'sd-2',
    category: 'system_design',
    subcategory: 'messaging',
    difficulty: 'senior',
    title: 'Когда нужна очередь сообщений (Kafka/RabbitMQ)?',
    answer:
      'Асинхронная обработка, буфер пиков, развязка сервисов и гарантии доставки. Учитывай at-least-once vs exactly-once, идемпотентных consumer и dead-letter queue. Не тащи брокер без явной потребности.',
    tags: ['messaging', 'architecture'],
  },
];