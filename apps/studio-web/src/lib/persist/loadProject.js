import { useStudioStore } from '../../store/useStudioStore.js';
import { idbGetProject, idbPutKv, idbListRecentProjects } from './idbWrite.js';
import { recordToStateSlice } from './serialize.js';

/**
 * @param {string} projectId
 * @returns {Promise<boolean>}
 */
export async function loadProjectIntoStore(projectId) {
  const rec = await idbGetProject(projectId);
  if (!rec) return false;
  const slice = recordToStateSlice(rec);
  useStudioStore.setState({
    ...slice,
    lastBatchApplySummary: null,
  });
  await idbPutKv('lastProjectId', projectId);
  const recent = await idbListRecentProjects();
  useStudioStore.setState({ recentProjects: recent });
  return true;
}
