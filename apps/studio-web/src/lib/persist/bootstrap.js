import { useStudioStore } from '../../store/useStudioStore.js';
import { idbGetKv, idbGetProject, idbListRecentProjects } from './idbWrite.js';
import { recordToStateSlice } from './serialize.js';
import { markPersistenceBootstrapped } from './subscribe.js';
import { studioLogger } from '../observability/logger.js';

/**
 * Carrega último projeto (kv `lastProjectId`) e aplica ao store.
 * @returns {Promise<boolean>} true se restaurou dados
 */
export async function bootstrapPersistedSession() {
  try {
    const row = await idbGetKv('lastProjectId');
    const lastId = row && typeof row.value === 'string' ? row.value : null;
    const recent = await idbListRecentProjects();
    useStudioStore.setState({ recentProjects: recent });

    if (!lastId) {
      markPersistenceBootstrapped();
      return false;
    }

    const rec = await idbGetProject(lastId);
    if (!rec) {
      markPersistenceBootstrapped();
      return false;
    }

    const slice = recordToStateSlice(rec);
    useStudioStore.setState(slice);
    markPersistenceBootstrapped();
    const recentAfter = await idbListRecentProjects();
    useStudioStore.setState({ recentProjects: recentAfter });
    return true;
  } catch (e) {
    studioLogger.error('persist.bootstrap_failed', { error: String(e) });
    markPersistenceBootstrapped();
    return false;
  }
}
