import { describe, it, expect } from 'vitest';
import { migrateProjectRecord } from './migrate.js';
import { PERSIST_SCHEMA_VERSION } from './constants.js';

describe('migrateProjectRecord', () => {
  it('preenche campos mínimos na v0', () => {
    const raw = {
      id: 'proj-1',
      diagrams: [],
      templates: [],
    };
    const m = migrateProjectRecord(raw);
    expect(m.meta.schemaVersion).toBe(PERSIST_SCHEMA_VERSION);
    expect(m.project.projectId).toBe('proj-1');
    expect(Array.isArray(m.project.batchSelectedIds)).toBe(true);
    expect(m.project.ui.exportSuffix).toBe('');
    expect(typeof m.savedAt).toBe('string');
    expect(typeof m.meta.savedAt).toBe('string');
  });

  it('mantém schemaVersion >= 1', () => {
    const m = migrateProjectRecord({
      id: 'x',
      project: { projectId: 'x', projectName: 'A', selectedDiagramId: null, batchSelectedIds: [], ui: {} },
      diagrams: [],
      templates: [],
      meta: { schemaVersion: 1, savedAt: '2020-01-01T00:00:00.000Z' },
    });
    expect(m.project.projectName).toBe('A');
  });
});
