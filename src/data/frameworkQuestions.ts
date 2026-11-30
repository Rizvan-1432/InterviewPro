import type { Question } from '../types';

/** Вопросы по всем фреймворкам (Frontend → Фреймворки). */
export const FRAMEWORK_QUESTIONS: Question[] = [
  // —— React ——
  {
    id: 'fe-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'react',
    difficulty: 'middle',
    title: 'Что такое Virtual DOM и зачем он нужен?',
    answer:
      'Легковесная копия дерева UI в памяти. При изменении состояния фреймворк строит новое дерево, сравнивает (diff) и минимально обновляет реальный DOM. Снижает количество дорогих операций с DOM.',
    tags: ['React', 'performance'],
  },
  {
    id: 'fe-react-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'react',
    difficulty: 'junior',
    title: 'Зачем в списках React нужен prop key?',
    answer:
      'Key помогает reconciler сопоставить элементы между рендерами и обновить/переместить узлы без лишнего unmount. Без стабильного key при сортировке или фильтрации теряется состояние инпутов и анимаций. Не используй index как key, если порядок меняется.',
    tags: ['React', 'lists'],
  },
  {
    id: 'fe-react-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'react',
    difficulty: 'middle',
    title: 'Когда срабатывает useEffect и зачем массив зависимостей?',
    answer:
      'После paint, асинхронно относительно рендера. Пустой [] — только mount/unmount (подписки, fetch один раз). Без массива — после каждого рендера (часто ошибка). С deps — когда сравнение deps по Object.is изменилось. Cleanup вызывается перед следующим эффектом и при размонтировании.',
    tags: ['React', 'hooks'],
  },
  {
    id: 'fe-react-3',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'react',
    difficulty: 'senior',
    title: 'Чем React.memo отличается от useMemo?',
    answer:
      'React.memo мемоизирует компонент целиком (shallow compare props). useMemo кэширует результат вычисления между рендерами одного компонента. Оба не спасают от лишних ререндеров без стабильных ссылок (useCallback, поднятие state). Профилируй перед оптимизацией.',
    tags: ['React', 'performance'],
  },
  // —— Vue ——
  {
    id: 'fe-vue-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'vue',
    difficulty: 'junior',
    title: 'Как во Vue 3 устроена реактивность?',
    answer:
      'Proxy оборачивает объект: чтение регистрирует зависимость (track), запись триггерит обновление (trigger). ref — обёртка для примитивов с .value. В шаблоне ref разворачивается автоматически. В Vue 2 был Object.defineProperty — не ловил добавление ключей и массивы хуже.',
    tags: ['Vue', 'reactivity'],
  },
  {
    id: 'fe-vue-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'vue',
    difficulty: 'middle',
    title: 'computed vs watch во Vue — когда что?',
    answer:
      'computed — производное значение с кэшем, синхронно из реактивных данных (fullName, фильтры). watch — побочные эффекты при изменении источника (API, localStorage, сторонние библиотеки). watchEffect без явного источника, сразу трекает зависимости при первом запуске.',
    tags: ['Vue', 'Composition API'],
  },
  {
    id: 'fe-vue-3',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'vue',
    difficulty: 'middle',
    title: 'Зачем Pinia вместо Vuex?',
    answer:
      'Официальный store для Vue 3: без mutations, TypeScript из коробки, модульные stores без вложенности modules. API ближе к composables. Vuex 4 остаётся для легаси; в новых проектах — Pinia.',
    tags: ['Vue', 'state'],
  },
  // —— Angular ——
  {
    id: 'fe-ng-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'angular',
    difficulty: 'middle',
    title: 'Как в Angular работает Change Detection?',
    answer:
      'По умолчанию Zone.js патчит async API и запускает CD после событий. Обход дерева компонентов сверху вниз, проверка bindings. OnPush проверяет компонент только при новых @Input (reference), событии в шаблоне или async pipe. Signals (новые версии) сужают зону обновлений.',
    tags: ['Angular', 'CD'],
  },
  {
    id: 'fe-ng-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'angular',
    difficulty: 'junior',
    title: 'Что такое Dependency Injection в Angular?',
    answer:
      'Сервисы регистрируются в injector (root, module, component). Конструктор компонента запрашивает токен — получает singleton или иерархический экземпляр. Удобно для HTTP, конфигурации, тестов (mock providers). Отличается от глобальных синглтонов явными границами жизни.',
    tags: ['Angular', 'DI'],
  },
  {
    id: 'fe-ng-3',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'angular',
    difficulty: 'senior',
    title: 'Standalone components vs NgModule',
    answer:
      'Standalone объявляет imports прямо в @Component, без оборачивающего NgModule — рекомендованный путь с Angular 17+. NgModule по-прежнему в legacy: shared/feature модули. Миграция — постепенная; bootstrap через bootstrapApplication.',
    tags: ['Angular', 'modules'],
  },
  // —— Svelte ——
  {
    id: 'fe-sv-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'svelte',
    difficulty: 'junior',
    title: 'Почему Svelte называют «компилятором», а не runtime-фреймворком?',
    answer:
      'Svelte переносит работу в этап сборки: компонент компилируется в точечные DOM-операции без Virtual DOM. Меньше runtime и bundle. Реактивность через присваивание ($:) и stores. На собесе: сравни с React по размеру и модели обновлений.',
    tags: ['Svelte', 'compiler'],
  },
  {
    id: 'fe-sv-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'svelte',
    difficulty: 'middle',
    title: 'Чем отличаются $: и stores в Svelte?',
    answer:
      '$:` — реактивные объявления и statements: пересчитываются при изменении зависимостей. `writable`/`readable` stores — внешнее реактивное состояние, подписка через auto-subscribe `$store`. Для межкомпонентного state — stores; для локальной логики — $: и let.',
    tags: ['Svelte', 'reactivity'],
  },
  // —— Solid ——
  {
    id: 'fe-so-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'solid',
    difficulty: 'middle',
    title: 'Как в Solid устроена реактивность без Virtual DOM?',
    answer:
      'Fine-grained реактивность: сигналы (createSignal) и эффекты (createEffect). Компонент выполняется один раз, JSX компилируется в привязки к DOM. Обновляются только затронутые узлы. JSX похож на React, но props не реактивны — деструктуризация ломает tracking.',
    tags: ['Solid', 'signals'],
  },
  {
    id: 'fe-so-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'solid',
    difficulty: 'senior',
    title: 'Почему в Solid нельзя деструктурировать props?',
    answer:
      'Props — прокси с геттерами для отслеживания чтений. const { x } = props «снимает» значение один раз. Используй props.x, splitProps или передавай через accessors. Аналог ошибки с React hooks deps — потеря реактивности.',
    tags: ['Solid', 'props'],
  },
  // —— Preact ——
  {
    id: 'fe-pr-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'preact',
    difficulty: 'junior',
    title: 'Зачем Preact, если есть React?',
    answer:
      'Совместимый с React API (~3 KB gzip): тот же JSX и hooks для лёгких виджетов и embedded UI. aliases через preact/compat под крупные библиотеки. Меньше экосистема и отличия в edge cases (синтетические события, детали reconciler).',
    tags: ['Preact', 'bundle size'],
  },
  {
    id: 'fe-pr-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'preact',
    difficulty: 'middle',
    title: 'Как мигрировать React-проект на Preact?',
    answer:
      'preact/compat + алиасы в bundler (react → preact/compat). Проверь библиотеки, зависящие от внутренностей React 18. E2E и визуальные тесты. Часто выигрыш на landing и микрофронтах; сложные админки — оставляют React.',
    tags: ['Preact', 'migration'],
  },
  // —— Qwik ——
  {
    id: 'fe-qw-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'qwik',
    difficulty: 'middle',
    title: 'Что такое resumability в Qwik?',
    answer:
      'Приложение не «гидрируется» заново — сериализованное состояние и привязки обработчиков (qwikloader) продолжают работу на клиенте. JS подгружается по мере взаимодействия. Цель — минимальный initial JS и быстрый TTI по сравнению с классической hydration.',
    tags: ['Qwik', 'performance'],
  },
  {
    id: 'fe-qw-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'qwik',
    difficulty: 'senior',
    title: 'Зачем в Qwik разделяют серверный и клиентский код $?',
    answer:
      'Ленивая загрузка гранулярных чанков: useVisibleTask$, useSignal на границах serializable state. Компилятор знает, какой код можно выполнить на сервере, а какой — только в браузере. Ошибка — несериализуемые объекты в state.',
    tags: ['Qwik', 'SSR'],
  },
  // —— Lit ——
  {
    id: 'fe-li-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'lit',
    difficulty: 'junior',
    title: 'Что такое Web Components и роль Lit?',
    answer:
      'Стандарт: Custom Elements, Shadow DOM, HTML templates. Lit — тонкая библиотека для реактивных шаблонов (`lit-html`) и классов (`@customElement`). Хорош для design system в разных стеках. Собес: инкапсуляция стилей, lifecycle callback connectedCallback.',
    tags: ['Lit', 'Web Components'],
  },
  {
    id: 'fe-li-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'lit',
    difficulty: 'middle',
    title: 'Зачем Shadow DOM в Lit-компонентах?',
    answer:
      'Изолирует DOM и CSS от внешней страницы; слоты (slot) прокидывают light DOM внутрь. Глобальные стили не ломают компонент и наоборот. Минусы: темизация сложнее, accessibility требует явных ARIA. Часто комбинируют CSS custom properties для тем.',
    tags: ['Lit', 'Shadow DOM'],
  },
  // —— Alpine ——
  {
    id: 'fe-al-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'alpine',
    difficulty: 'junior',
    title: 'Для каких задач подходит Alpine.js?',
    answer:
      'Лёгкая реактивность в HTML (x-data, x-bind, x-on) без сборки SPA: вкладки, модалки, формы в Laravel/WordPress. Не заменяет React для сложного state. Декларативно похож на Vue, но живёт в разметке сервера.',
    tags: ['Alpine.js'],
  },
  {
    id: 'fe-al-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'alpine',
    difficulty: 'middle',
    title: 'Чем Alpine.store отличается от x-data?',
    answer:
      'x-data — локальный scope компонента на элементе. Alpine.store — глобальное реактивное хранилище, доступное из любого x-data. Для шапки/корзины на мультистраничном сайте — store; для изолированного виджета — x-data.',
    tags: ['Alpine.js', 'state'],
  },
  // —— Ember ——
  {
    id: 'fe-em-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'ember',
    difficulty: 'middle',
    title: 'Что задаёт «дорогое» мнение Ember?',
    answer:
      'Conventions over configuration: маршрутизация, data layer (Ember Data), CLI ember generate. Долгоживущие enterprise SPA. Меньше гибкости, чем React, зато единая структура команды. На собесе — сравни с Angular по уровню «batteries included».',
    tags: ['Ember.js'],
  },
  {
    id: 'fe-em-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'ember',
    difficulty: 'senior',
    title: 'Как устроен Ember Data?',
    answer:
      'ORM для SPA: модели, адаптеры, сериализаторы; кеш identity map. Изменения через store.push/findRecord; релиз relationships. Полезно понимать для легаси; в зелёных полях чаще TanStack Query + REST.',
    tags: ['Ember.js', 'data'],
  },
  // —— Next.js ——
  {
    id: 'fe-next-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'nextjs',
    difficulty: 'middle',
    title: 'Чем Server Components отличаются от Client Components в Next.js?',
    answer:
      'RSC рендерятся на сервере, не попадают в клиентский bundle (нет useState/useEffect). «use client» — граница: ниже можно хуки и браузерные API. Паттерн: серверные обёртки грузят данные, клиентские листья — интерактив. Меньше JS на клиенте, но учитывай serialization props.',
    tags: ['Next.js', 'RSC'],
  },
  {
    id: 'fe-next-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'nextjs',
    difficulty: 'middle',
    title: 'SSR, SSG и ISR в Next.js — кратко',
    answer:
      'SSR — HTML на каждый запрос (динамика, SEO). SSG (generateStaticParams) — HTML на билде. ISR — статика + revalidate по интервалу или on-demand. Выбор: контент редко меняется → SSG/ISR; персонализация/свежие данные → SSR или client fetch с RSC.',
    tags: ['Next.js', 'rendering'],
  },
  // —— Nuxt ——
  {
    id: 'fe-nu-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'nuxt',
    difficulty: 'middle',
    title: 'Что даёт Nuxt поверх Vue?',
    answer:
      'Файловая маршрутизация, SSR/SSG, auto-import composables и компонентов, nitro server. useFetch/useAsyncData для данных с гидратацией. Как Next для Vue. layers и modules для переиспользования конфигов между проектами.',
    tags: ['Nuxt', 'Vue'],
  },
  {
    id: 'fe-nu-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'nuxt',
    difficulty: 'junior',
    title: 'Зачем NuxtLink вместо обычного <a>?',
    answer:
      'Клиентская навигация без полной перезагрузки, prefetch видимых ссылок, сохранение состояния layout. Внешние URL — обычный a. Связано с Vue Router под капотом и улучшает perceived performance.',
    tags: ['Nuxt', 'routing'],
  },
  // —— Remix ——
  {
    id: 'fe-rx-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'remix',
    difficulty: 'middle',
    title: 'Как Remix обрабатывает данные и формы?',
    answer:
      'Маршрут — loader (GET) + action (mutations). Нативные <Form> с progressive enhancement: работает без JS. Ошибки через ErrorBoundary на уровне route. Фокус на веб-стандартах и nested routes вместо client-only fetch.',
    tags: ['Remix', 'forms'],
  },
  {
    id: 'fe-rx-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'remix',
    difficulty: 'senior',
    title: 'Чем Remix отличается от Next.js в модели данных?',
    answer:
      'Remix: колокация loader/action с UI, меньше клиентского кеша, акцент на POST/revalidate. Next: RSC, cache, middleware, широкая Vercel-экосистема. Выбор зависит от хостинга и команды; после слияния линий React Router 7 близок к Remix.',
    tags: ['Remix', 'architecture'],
  },
  // —— Gatsby ——
  {
    id: 'fe-ga-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'gatsby',
    difficulty: 'middle',
    title: 'Как Gatsby строит статический сайт?',
    answer:
      'Build time: GraphQL-слой (source plugins) → createPages. Генерация HTML+данных для каждого маршрута. image-sharp, MDX. Подходит для блогов/маркетинга. Минусы: долгий build на больших каталогах; часто уходят на Next/Astro.',
    tags: ['Gatsby', 'SSG'],
  },
  {
    id: 'fe-ga-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'gatsby',
    difficulty: 'junior',
    title: 'Зачем Gatsby Image (gatsby-plugin-image)?',
    answer:
      'Автоматический responsive srcset, lazy loading, placeholder blur, WebP. Оптимизация на build или runtime через CDN. На собесе свяжи с LCP и CLS — правильные размеры и приоритет hero-изображений.',
    tags: ['Gatsby', 'images'],
  },
  // —— Astro ——
  {
    id: 'fe-as-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'astro',
    difficulty: 'middle',
    title: 'Что такое островная архитектура (Islands) в Astro?',
    answer:
      'По умолчанию весь контент — статический HTML без client JS. Интерактивные острова (client:load, client:visible) гидрируют только нужные виджеты. Можно встроить React, Vue, Svelte в одной странице. Минимум JS для контентных сайтов.',
    tags: ['Astro', 'islands'],
  },
  {
    id: 'fe-as-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'astro',
    difficulty: 'junior',
    title: 'Когда выбрать Astro вместо Next.js?',
    answer:
      'Преимущественно контент (документация, блог, маркетинг) с редкой интерактивностью — Astro. SaaS-панель, real-time, единый React-стек — Next. Astro 4+ поддерживает SSR через адаптеры, но сильная сторона — нулевой или малый JS по умолчанию.',
    tags: ['Astro', 'SSG'],
  },
  // —— SvelteKit ——
  {
    id: 'fe-sk-1',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'sveltekit',
    difficulty: 'middle',
    title: 'Что такое +page.server.ts в SvelteKit?',
    answer:
      'Load-функции на сервере: безопасный доступ к БД и секретам, данные для страницы до рендера. +page.ts — универсальный load (и клиент, и сервер с осторожностью). Form actions в +page.server для прогрессивных форм. Аналог Remix loaders.',
    tags: ['SvelteKit', 'SSR'],
  },
  {
    id: 'fe-sk-2',
    category: 'frontend',
    subcategory: 'frameworks',
    framework: 'sveltekit',
    difficulty: 'junior',
    title: 'Чем SvelteKit отличается от «голого» Svelte?',
    answer:
      'Маршрутизация, SSR/adapters (Node, Vercel, static), code splitting, hooks.server. Svelte — язык и компоненты; SvelteKit — full-stack meta-framework как Next/Nuxt. create-svelte задаёт шаблон с файловыми маршрутами.',
    tags: ['SvelteKit'],
  },
];