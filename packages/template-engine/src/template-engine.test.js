import { describe, it, expect } from 'vitest';
import {
  validateTemplateDefinition,
  cloneTemplateDefinition,
  mergeTemplateAndOverride,
  buildRenderSnapshot,
  templateDefinitionToBaseTheme,
  computeEffectiveHash,
  TemplateEngineError,
} from './index.js';
import { renderDiagram } from '@mermaid-studio/renderer-core';

const darkNavy = {
  name: 'Dark Navy',
  scope: 'flowchart',
  version: 1,
  canvas: { background: '#0D1B2A', padding: 40 },
  node: {
    fill: '#1E3A5F',
    border: '#4AA8E0',
    borderWidth: 1,
    borderRadius: 8,
    paddingX: 16,
    paddingY: 12,
    maxWidth: 320,
  },
  font: {
    family: 'Inter, Arial, sans-serif',
    sizeTitle: 13,
    sizeBody: 11,
    colorTitle: '#E8F0FE',
    colorBody: '#A8C4E0',
    lineHeight: 1.45,
  },
  edge: {
    color: '#4AA8E0',
    width: 1.5,
    labelColor: '#A8C4E0',
    labelPaddingX: 12,
    labelPaddingY: 6,
    labelRadius: 8,
  },
  layout: { layerGap: 70, nodeGap: 60, wrapPolicy: 'wrap' },
};

describe('template-engine', () => {
  it('template inválido falha com mensagem útil', () => {
    expect(() =>
      validateTemplateDefinition({ name: 'X', scope: 'sequence' }),
    ).toThrow(TemplateEngineError);
    try {
      validateTemplateDefinition({ name: 'X', scope: 'sequence' });
    } catch (e) {
      expect(e.message).toContain('Template inválido');
    }
    expect(() => validateTemplateDefinition({ name: '', scope: 'flowchart' })).toThrow(
      TemplateEngineError,
    );
  });

  it('override parcial funciona', () => {
    const m = mergeTemplateAndOverride(darkNavy, {
      node: { fill: '#000000' },
      version: 2,
    });
    expect(m.node?.fill).toBe('#000000');
    expect(m.version).toBe(2);
    expect(m.name).toBe('Dark Navy');
    expect(m.canvas?.background).toBe('#0D1B2A');
  });

  it('merge profundo estável nos blocos aninhados', () => {
    const m = mergeTemplateAndOverride(darkNavy, {
      font: { sizeBody: 10 },
    });
    expect(m.font?.sizeBody).toBe(10);
    expect(m.font?.family).toBe('Inter, Arial, sans-serif');
  });

  it('effectiveHash muda quando deve mudar', () => {
    const a = buildRenderSnapshot({ template: darkNavy });
    const b = buildRenderSnapshot({
      template: darkNavy,
      overridePatch: { node: { fill: '#ffffff' } },
    });
    expect(a.effectiveHash).not.toBe(b.effectiveHash);
    const c = buildRenderSnapshot({ template: darkNavy });
    expect(c.effectiveHash).toBe(a.effectiveHash);
  });

  it('clone não partilha referência mutável', () => {
    const v = validateTemplateDefinition(darkNavy);
    const c = cloneTemplateDefinition(v);
    c.node = { ...c.node, fill: '#ff0000' };
    expect(v.node?.fill).toBe('#1E3A5F');
  });

  it('templateDefinitionToBaseTheme mapeia para renderer', () => {
    const def = validateTemplateDefinition(darkNavy);
    const bt = templateDefinitionToBaseTheme(def);
    expect(bt.layout?.rankSep).toBe(70);
    expect(bt.layout?.nodeSep).toBe(60);
    expect(bt.node?.stroke).toBe('#4AA8E0');
    expect(bt.font?.bodyPx).toBe(11);
    expect(bt.edge?.color).toBe('#4AA8E0');
    expect(bt.edgeLabel?.paddingX).toBe(12);
  });

  it('integração: snapshot + renderDiagram', () => {
    const { effectiveTheme } = buildRenderSnapshot({
      template: darkNavy,
      overridePatch: {},
    });
    const src = `graph TD
    A["Alpha"] --> B["Beta"]
    `;
    const r = renderDiagram({ source: src, template: effectiveTheme });
    expect(r.svg).toContain('#0D1B2A');
    expect(r.svg).toContain('#4AA8E0');
    expect(effectiveTheme.templateVersion).toBe(1);
    expect(effectiveTheme.scope).toBe('flowchart');
  });

  it('computeEffectiveHash é determinístico', () => {
    const o = { baseTheme: { a: 1 }, name: 'n', scope: 'flowchart', templateVersion: 1 };
    expect(computeEffectiveHash(o)).toBe(computeEffectiveHash({ ...o }));
  });
});
