export const QUESTIONS_BUMP_KEY = 'interviewpro-questions-bump';
export const QUESTIONS_SYNC_CHANNEL = 'interviewpro-questions-updated';

export function notifyQuestionsCatalogChanged() {
  try {
    const channel = new BroadcastChannel(QUESTIONS_SYNC_CHANNEL);
    channel.postMessage({ at: Date.now() });
    channel.close();
  } catch {
    /* BroadcastChannel unsupported */
  }
  localStorage.setItem(QUESTIONS_BUMP_KEY, String(Date.now()));
}