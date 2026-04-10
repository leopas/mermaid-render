/** @vitest-environment node */
import { describe, it, expect } from 'vitest';
import { renderDiagram } from '@mermaid-studio/renderer-core';
import { buildRenderSnapshot } from '@mermaid-studio/template-engine';
import { DEFAULT_STUDIO_TEMPLATE } from '../defaultTemplate.js';
import { createEmptyExportReport } from './exportPipeline.js';

const snap = buildRenderSnapshot({ template: DEFAULT_STUDIO_TEMPLATE, overridePatch: {} });

describe('exportPipeline (SVG alinhado ao studio)', () => {
  it('createEmptyExportReport tem forma estável', () => {
    expect(createEmptyExportReport()).toEqual({
      total: 0,
      ok: 0,
      errors: 0,
      files: [],
    });
  });

  it('renderDiagram produz SVG utilizável para exportação', () => {
    const { svg, layout } = renderDiagram({
      source: 'graph TD\nA["Alpha"]-->B["Beta"]\n',
      template: snap.effectiveTheme,
    });
    expect(svg).toContain('<svg');
    expect(svg).toContain('Alpha');
    expect(layout.canvasW).toBeGreaterThan(0);
    expect(layout.canvasH).toBeGreaterThan(0);
  });
});
