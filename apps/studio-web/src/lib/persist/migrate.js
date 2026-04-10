import { PERSIST_SCHEMA_VERSION } from './constants.js';

/** @param {unknown} rec */
export function migrateProjectRecord(rec) {
  if (!rec || typeof rec !== 'object') {
    throw new Error('Registo de projeto inválido');
  }
  const out = /** @type {Record<string, unknown>} */ (structuredClone(rec));

  if (!out.project || typeof out.project !== 'object') {
    out.project = {};
  }
  const project = /** @type {Record<string, unknown>} */ (out.project);

  if (!Array.isArray(out.diagrams)) out.diagrams = [];
  if (!Array.isArray(out.templates)) out.templates = [];
  if (!out.meta || typeof out.meta !== 'object') {
    out.meta = {};
  }
  const meta = /** @type {Record<string, unknown>} */ (out.meta);

  let v = typeof meta.schemaVersion === 'number' ? meta.schemaVersion : 0;
  if (v < 1) {
    if (!project.projectId && typeof out.id === 'string') {
      project.projectId = out.id;
    }
    if (!project.projectName) project.projectName = 'Projeto';
    if (!('selectedDiagramId' in project)) project.selectedDiagramId = null;
    if (!Array.isArray(project.batchSelectedIds)) project.batchSelectedIds = [];
    if (!project.ui || typeof project.ui !== 'object') {
      project.ui = { zoom: 100, fitMode: true, showGrid: false, previewFullscreen: false, exportSuffix: '' };
    }
    meta.schemaVersion = 1;
    v = 1;
  }

  if (v < PERSIST_SCHEMA_VERSION) {
    meta.schemaVersion = PERSIST_SCHEMA_VERSION;
  }

  if (typeof meta.savedAt !== 'string') {
    meta.savedAt = new Date().toISOString();
  }
  if (typeof out.savedAt !== 'string') {
    out.savedAt = meta.savedAt;
  }

  return /** @type {Record<string, unknown>} */ (out);
}
