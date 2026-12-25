export const API_WAKE_EVENT = 'interviewpro-api-wake';
export const API_WAKE_DELAY_MS = 2500;
export const API_REQUEST_TIMEOUT_MS = 45000;

export type ApiWakeDetail = {
  waking: boolean;
  attempt: number;
};

let wakingCount = 0;

export function isApiWaking(): boolean {
  return wakingCount > 0;
}

function emit(detail: ApiWakeDetail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ApiWakeDetail>(API_WAKE_EVENT, { detail }));
}

export function beginApiWakeWatch(attempt: number): () => void {
  let shown = false;
  const timer = window.setTimeout(() => {
    shown = true;
    wakingCount += 1;
    emit({ waking: true, attempt });
  }, API_WAKE_DELAY_MS);

  return () => {
    window.clearTimeout(timer);
    if (shown) {
      wakingCount = Math.max(0, wakingCount - 1);
      if (wakingCount === 0) emit({ waking: false, attempt });
    }
  };
}
