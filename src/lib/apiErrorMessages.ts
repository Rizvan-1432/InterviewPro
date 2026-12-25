const EXACT: Record<string, string> = {
  'Invalid admin key': 'Неверный ключ администратора',
  'ADMIN_API_KEY is not configured on the server': 'Ключ администратора не настроен на сервере',
  Unauthorized: 'Требуется авторизация',
  Forbidden: 'Доступ запрещён',
  'Bad Request': 'Некорректный запрос',
  'Internal Server Error': 'Внутренняя ошибка сервера',
  'Failed to fetch': 'Не удалось связаться с сервером',
};

export function localizeApiErrorMessage(message: string): string {
  const trimmed = message.trim();
  if (!trimmed) return 'Произошла ошибка';
  if (EXACT[trimmed]) return EXACT[trimmed];

  const lower = trimmed.toLowerCase();
  if (lower.includes('invalid admin key')) return 'Неверный ключ администратора';
  if (lower.includes('unauthorized')) return 'Требуется авторизация';
  if (lower.includes('must be an email') || lower.includes('must be a valid email')) {
    return 'Укажите корректный email';
  }
  if (lower.includes('password') && lower.includes('8')) {
    return 'Пароль не короче 8 символов';
  }
  return trimmed;
}
