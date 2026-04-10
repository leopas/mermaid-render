import { describe, it, expect } from 'vitest';
import {
  diagramStatusSchema,
  engineSchema,
  renderFormatSchema,
  renderStatusSchema,
  wrapPolicySchema,
  templateDefinitionSchema,
  persistedProjectRecordSchema,
  templateDefinitionToJsonSchema,
} from './index.js';

describe('shared-schemas enums', () => {
  it('aceita valores canónicos', () => {
    expect(engineSchema.parse('industrial-flowchart')).toBe('industrial-flowchart');
    expect(engineSchema.parse('sequence-diagram')).toBe('sequence-diagram');
    expect(diagramStatusSchema.parse('ready')).toBe('ready');
    expect(renderFormatSchema.parse('both')).toBe('both');
    expect(renderStatusSchema.parse('queued')).toBe('queued');
    expect(wrapPolicySchema.parse('truncate')).toBe('truncate');
  });
});

describe('templateDefinitionSchema', () => {
  it('rejeita propriedades extra', () => {
    const bad = { name: 'T', scope: 'flowchart', version: 1, extra: 1 };
    expect(() => templateDefinitionSchema.parse(bad)).toThrow();
  });
});

describe('persistedProjectRecordSchema', () => {
  it('aceita registo mínimo migrado', () => {
    const rec = {
      id: 'proj-1',
      savedAt: '2020-01-01T00:00:00.000Z',
      project: {
        projectId: 'proj-1',
        projectName: 'P',
        selectedDiagramId: null,
        batchSelectedIds: [],
        ui: { zoom: 100, fitMode: true, showGrid: false, exportSuffix: '' },
      },
      diagrams: [],
      templates: [],
      meta: { savedAt: '2020-01-01T00:00:00.000Z', schemaVersion: 1 },
    };
    expect(() => persistedProjectRecordSchema.parse(rec)).not.toThrow();
  });
});

describe('JSON Schema export', () => {
  it('gera objecto com definitions', () => {
    const j = templateDefinitionToJsonSchema();
    expect(j.definitions?.TemplateDefinition).toBeDefined();
  });
});
