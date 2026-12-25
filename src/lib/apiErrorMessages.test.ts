import { describe, expect, it } from 'vitest';
import { localizeApiErrorMessage } from './apiErrorMessages';

describe('localizeApiErrorMessage', () => {
  it('translates English admin and auth errors', () => {
    expect(localizeApiErrorMessage('Invalid admin key')).toBe('Неверный ключ администратора');
    expect(localizeApiErrorMessage('Unauthorized')).toBe('Требуется авторизация');
    expect(localizeApiErrorMessage('email must be an email')).toBe('Укажите корректный email');
  });

  it('keeps already localized messages', () => {
    expect(localizeApiErrorMessage('Укажите корректный email')).toBe('Укажите корректный email');
  });
});
