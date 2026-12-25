import { useLayoutEffect } from 'react';

/** Сброс прокрутки документа (мобильный PWA скроллит window, не .app). */
export function scrollAppToTop() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function useScrollToTop(deps: readonly unknown[]) {
  useLayoutEffect(() => {
    scrollAppToTop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- намеренно только перечисленные deps
  }, deps);
}