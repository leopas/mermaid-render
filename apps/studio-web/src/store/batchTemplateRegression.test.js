import { describe, it, expect, beforeEach } from 'vitest';
import { buildRenderSnapshot } from '@mermaid-studio/template-engine';
import { DEFAULT_STUDIO_TEMPLATE } from '../defaultTemplate.js';
import { useStudioStore } from './useStudioStore.js';

const snap = buildRenderSnapshot({ template: DEFAULT_STUDIO_TEMPLATE, overridePatch: {} });

function resetForBatchTest() {
  useStudioStore.setState({
    projectId: 'batch-reg-proj',
    projectName: 'Batch test',
    diagrams: [
      {
        id: 'd1',
        name: 'a.mmd',
        source: 'graph TD\nA-->B\n',
        engine: 'industrial-flowchart',
        status: 'ready',
        templateId: 'default',
        overridePatch: { node: { fill: '#c0ffee' } },
        effectiveTheme: structuredClone(snap.effectiveTheme),
        templateVersion: snap.effectiveTheme.templateVersion,
      },
    ],
    selectedDiagramId: 'd1',
    batchSelectedIds: ['d1'],
    templateVariations: [],
    recentProjects: [],
    isImporting: false,
    lastBatchApplySummary: null,
    ui: { zoom: 100, fitMode: true, showGrid: false, exportSuffix: '' },
  });
}

describe('CRP-013 regressão template em lote', () => {
  beforeEach(() => {
    resetForBatchTest();
  });

  it('applyTemplateBatch com keep preserva cor do override', async () => {
    await useStudioStore.getState().applyTemplateBatch({
      templateCatalogId: 'dark-navy',
      targetMode: 'all',
      overridePolicy: 'keep',
    });
    const d = useStudioStore.getState().diagrams.find((x) => x.id === 'd1');
    expect(d).toBeDefined();
    expect(d.overridePatch?.node?.fill).toBe('#c0ffee');
    expect(d.templateId).toBe('dark-navy');
    expect(d.effectiveTheme?.baseTheme?.node?.fill).toBe('#c0ffee');
    const summary = useStudioStore.getState().lastBatchApplySummary;
    expect(summary?.affected).toBe(1);
    expect(summary?.preservedOverrides).toBe(1);
  });
});
