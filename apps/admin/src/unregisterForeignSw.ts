/** Снимаем service worker тренажёра (scope `/`), иначе на телефоне кэш подменяет админку. */
export async function unregisterForeignServiceWorkers(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    regs.map((reg) => {
      const url = reg.active?.scriptURL ?? reg.installing?.scriptURL ?? reg.waiting?.scriptURL ?? '';
      if (url.includes('/admin/')) return Promise.resolve(false);
      return reg.unregister();
    }),
  );
}