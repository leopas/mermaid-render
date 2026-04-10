import { assertValidPersistedProject, parsePersistedProjectRecord } from '@mermaid-studio/shared-schemas';
import { PERSIST_SCHEMA_VERSION } from './constants.js';
import { migrateProjectRecord } from './migrate.js';
import { rehydrateDiagramThemes } from './rehydrate.js';

/**
 * @typedef {{
 *   id: string,
 *   savedAt: string,
 *   project: {
 *     projectId: string,
 *     projectName: string,
 *     selectedDiagramId: string | null,
 *     batchSelectedIds: string[],
 *     ui: object,
 *   },
 *   diagrams: object[],
 *   templates: { id: string, name: string, definition: object }[],
 *   meta: { savedAt: string, schemaVersion: number },
 * }} PersistedProjectRecord
 */

const defaultUi = () => ({
  zoom: 100,
  fitMode: true,
  showGrid: false,
  previewFullscreen: false,
  exportSuffix: '',
});

/**
 * @param {object} state estado completo do Zustand
 * @returns {PersistedProjectRecord}
 */
export function buildPersistRecord(state) {
  const savedAt = new Date().toISOString();
  const record = {
    id: state.projectId,
    savedAt,
    project: {
      projectId: state.projectId,
      projectName: state.projectName,
      selectedDiagramId: state.selectedDiagramId,
      batchSelectedIds: [...state.batchSelectedIds],
      ui: { ...defaultUi(), ...state.ui },
    },
    diagrams: structuredClone(state.diagrams),
    templates: structuredClone(state.templateVariations),
    meta: {
      savedAt,
      schemaVersion: PERSIST_SCHEMA_VERSION,
    },
  };
  return assertValidPersistedProject(record);
}

/**
 * @param {PersistedProjectRecord | Record<string, unknown>} rec
 */
export function recordToStateSlice(rec) {
  const m = migrateProjectRecord(rec);
  const validated = parsePersistedProjectRecord(m);
  const templates = validated.templates ?? [];
  const uiMerge = { ...defaultUi(), ...(validated.project.ui ?? {}) };
  return {
    projectId: validated.project.projectId,
    projectName: validated.project.projectName ?? 'Projeto',
    diagrams: rehydrateDiagramThemes(validated.diagrams ?? [], templates),
    templateVariations: templates,
    selectedDiagramId: validated.project.selectedDiagramId ?? null,
    batchSelectedIds: Array.isArray(validated.project.batchSelectedIds)
      ? [...validated.project.batchSelectedIds]
      : [],
    ui: uiMerge,
    lastBatchApplySummary: null,
    isImporting: false,
  };
}
