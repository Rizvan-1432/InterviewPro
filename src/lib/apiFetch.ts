import { API_REQUEST_TIMEOUT_MS, beginApiWakeWatch } from './apiWake';

export class ApiTimeoutError extends Error {
  constructor(message = 'Сервер не ответил вовремя. Попробуйте ещё раз.') {
    super(message);
    this.name = 'ApiTimeoutError';
  }
}

type ApiFetchOptions = RequestInit & {
  timeoutMs?: number;
  retries?: number;
};

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function apiFetch(input: string, init: ApiFetchOptions = {}): Promise<Response> {
  const { timeoutMs = API_REQUEST_TIMEOUT_MS, retries = 1, ...requestInit } = init;
  let lastError: unknown;

  for (let attempt = 1; attempt <= retries + 1; attempt += 1) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    const stopWatch = beginApiWakeWatch(attempt);
    try {
      const res = await fetch(input, { ...requestInit, signal: controller.signal });
      return res;
    } catch (error) {
      lastError = error;
      const aborted = error instanceof DOMException && error.name === 'AbortError';
      if (attempt <= retries) {
        await sleep(800 * attempt);
        continue;
      }
      if (aborted) throw new ApiTimeoutError();
      throw error;
    } finally {
      window.clearTimeout(timeout);
      stopWatch();
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Не удалось связаться с сервером');
}
