/** Ручная проверка обновления PWA (Android ярлык). */
export async function checkForAppUpdate(): Promise<'checking' | 'waiting' | 'current' | 'unsupported'> {
  if (!('serviceWorker' in navigator)) return 'unsupported';
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return 'unsupported';
  await reg.update();
  if (reg.waiting) return 'waiting';
  return 'current';
}

export async function activateWaitingServiceWorker(): Promise<boolean> {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg?.waiting) return false;
  reg.waiting.postMessage({ type: 'SKIP_WAITING' });
  return true;
}