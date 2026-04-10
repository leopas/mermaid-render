import { describe, it, expect } from 'vitest';
import { buildRenderSnapshot } from '@mermaid-studio/template-engine';
import { DEFAULT_STUDIO_TEMPLATE } from '../../defaultTemplate.js';
import { buildPersistRecord, recordToStateSlice } from './serialize.js';

const snap = buildRenderSnapshot({ template: DEFAULT_STUDIO_TEMPLATE, overridePatch: {} });

const minimalState = {
  projectId: 'p-roundtrip-1',
  projectName: 'Projeto roundtrip',
  selectedDiagramId: 'd1',
  batchSelectedIds: [],
  templateVariations: [],
  diagrams: [
    {
      id: 'd1',
      name: 'fluxo.mmd',
      source: 'graph TD\nA-->B\n',
      engine: 'industrial-flowchart',
      status: 'ready',
      templateId: 'default',
      overridePatch: {},
      effectiveTheme: structuredClone(snap.effectiveTheme),
      templateVersion: snap.effectiveTheme.templateVersion,
    },
  ],
  ui: { zoom: 100, fitMode: true, showGrid: false, exportSuffix: '' },
};

describe('serialize persistência', () => {
  it('buildPersistRecord + recordToStateSlice preservam projeto e diagrama', () => {
    const rec = buildPersistRecord(minimalState);
    expect(rec.meta.schemaVersion).toBeDefined();
    const slice = recordToStateSlice(rec);
    expect(slice.projectName).toBe('Projeto roundtrip');
    expect(slice.diagrams).toHaveLength(1);
    expect(slice.diagrams[0].source).toContain('A-->B');
    expect(slice.diagrams[0].effectiveTheme?.baseTheme).toBeDefined();
  });
});
