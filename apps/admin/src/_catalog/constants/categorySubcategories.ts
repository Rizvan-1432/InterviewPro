import type { StudyCategoryId } from './categories';
import {
  FRONTEND_SUBCATEGORY_LABELS,
  FRONTEND_SUBCATEGORY_ORDER,
  FRONTEND_SUBCATEGORY_SHORT,
} from './frontendSubcategories';

export type SubcategoryMeta = {
  id: string;
  label: string;
  short: string;
};

function meta(id: string, label: string, short: string): SubcategoryMeta {
  return { id, label, short };
}

const BASICS: SubcategoryMeta[] = [
  meta('git', 'Git', 'Git'),
  meta('cs', 'Computer Science', 'CS'),
  meta('os', 'ОС и процессы', 'OS'),
  meta('career', 'Карьера и софт-скиллы', 'HR'),
];

const BACKEND: SubcategoryMeta[] = [
  meta('http_api', 'HTTP и REST API', 'API'),
  meta('architecture', 'Архитектура', 'Arc'),
  meta('concurrency', 'Параллелизм', 'Par'),
  meta('auth', 'Аутентификация', 'Auth'),
  meta('microservices', 'Микросервисы', 'μS'),
];

const DATABASES: SubcategoryMeta[] = [
  meta('sql', 'SQL основы', 'SQL'),
  meta('postgres', 'PostgreSQL', 'PG'),
  meta('indexes', 'Индексы и планы', 'Idx'),
  meta('transactions', 'Транзакции', 'TX'),
  meta('nosql', 'NoSQL', 'NoS'),
];

const NETWORKS: SubcategoryMeta[] = [
  meta('tcp_ip', 'TCP/IP', 'TCP'),
  meta('dns', 'DNS', 'DNS'),
  meta('http', 'HTTP/HTTPS', 'HTTP'),
  meta('tls', 'TLS и сертификаты', 'TLS'),
];

const DEVOPS: SubcategoryMeta[] = [
  meta('docker', 'Docker', 'DK'),
  meta('ci_cd', 'CI/CD', 'CI'),
  meta('kubernetes', 'Kubernetes', 'K8s'),
  meta('monitoring', 'Мониторинг', 'Mon'),
  meta('iac', 'Infrastructure as Code', 'IaC'),
];

const VIBE_CODER: SubcategoryMeta[] = [
  meta('ai_vibe', 'AI и Vibe Coding', 'AI'),
  meta('cursor_stack', 'Cursor, Rules, Skills, MCP и агенты', 'Cur'),
  meta('frontend', 'Frontend', 'FE'),
  meta('backend_api', 'Backend и API', 'API'),
  meta('databases', 'Базы данных', 'DB'),
  meta('security', 'Безопасность', 'Sec'),
  meta('git_qa', 'Git, тестирование и QA', 'QA'),
  meta('devops_deploy', 'DevOps и Deployment', 'Ops'),
  meta('architecture_perf', 'Архитектура и производительность', 'Arc'),
  meta('advanced_agents', 'AI Agents и продвинутая разработка', 'A+'),
];

const SECURITY: SubcategoryMeta[] = [
  meta('owasp', 'OWASP Top 10', 'OW'),
  meta('auth', 'Аутентификация', 'Au'),
  meta('crypto', 'Криптография', 'Cr'),
  meta('web_sec', 'Web-безопасность', 'Web'),
];

const ALGORITHMS: SubcategoryMeta[] = [
  meta('complexity', 'Сложность Big O', 'O'),
  meta('structures', 'Структуры данных', 'DS'),
  meta('sorting', 'Сортировки', 'Sort'),
  meta('graphs', 'Графы', 'Gr'),
  meta('dp', 'Динамическое програм.', 'DP'),
];

const SYSTEM_DESIGN: SubcategoryMeta[] = [
  meta('scaling', 'Масштабирование', 'Sc'),
  meta('cache', 'Кэширование', 'Ca'),
  meta('messaging', 'Очереди и брокеры', 'MQ'),
  meta('storage', 'Хранение данных', 'St'),
  meta('reliability', 'Надёжность', 'SLA'),
];

const FRONTEND: SubcategoryMeta[] = FRONTEND_SUBCATEGORY_ORDER.map((id) => ({
  id,
  label: FRONTEND_SUBCATEGORY_LABELS[id],
  short: FRONTEND_SUBCATEGORY_SHORT[id],
}));

/** Все подкатегории по направлению (порядок отображения в UI). */
export const CATEGORY_SUBCATEGORIES: Record<StudyCategoryId, readonly SubcategoryMeta[]> = {
  basics: BASICS,
  frontend: FRONTEND,
  backend: BACKEND,
  databases: DATABASES,
  networks: NETWORKS,
  devops: DEVOPS,
  vibe_coder: VIBE_CODER,
  security: SECURITY,
  algorithms: ALGORITHMS,
  system_design: SYSTEM_DESIGN,
};

export function subcategoriesFor(category: StudyCategoryId): readonly SubcategoryMeta[] {
  return CATEGORY_SUBCATEGORIES[category];
}

export function subcategoryLabel(category: StudyCategoryId, subcategoryId: string): string | undefined {
  return CATEGORY_SUBCATEGORIES[category].find((s) => s.id === subcategoryId)?.label;
}