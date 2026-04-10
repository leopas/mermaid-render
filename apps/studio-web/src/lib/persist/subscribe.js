import { useStudioStore } from '../../store/useStudioStore.js';
import { studioLogger } from '../observability/logger.js';
import { persistStoreState, idbListRecentProjects } from './idbWrite.js';

const DEBOUNCE_MS = 900;

let debounceTimer = /** @type {ReturnType<typeof setTimeout> | null} */ (null);
let persistenceBootstrapped = false;

export function markPersistenceBootstrapped() {
  persistenceBootstrapped = true;
}

export function isPersistenceBootstrapped() {
  return persistenceBootstrapped;
}

function scheduleDebouncedPersist() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void (async () => {
      try {
        await persistStoreState(useStudioStore.getState());
        const recent = await idbListRecentProjects();
        useStudioStore.setState({ recentProjects: recent });
      } catch (e) {
        studioLogger.error('persist.autosave_failed', { error: String(e) });
      }
    })();
  }, DEBOUNCE_MS);
}

/**
 * Subscrição Zustand: primeiro disparo ignorado; requer {@link markPersistenceBootstrapped} antes de agendar.
 * @returns {() => void} unsubscribe
 */
export function attachPersistSubscription() {
  let first = true;
  return useStudioStore.subscribe(() => {
    if (!persistenceBootstrapped) return;
    if (first) {
      first = false;
      return;
    }
    scheduleDebouncedPersist();
  });
}

/** Gravação imediata (botão Salvar / flush). */
export async function flushPersistNow() {
  clearTimeout(debounceTimer);
  debounceTimer = null;
  await persistStoreState(useStudioStore.getState());
  const recent = await idbListRecentProjects();
  useStudioStore.setState({ recentProjects: recent });
}
