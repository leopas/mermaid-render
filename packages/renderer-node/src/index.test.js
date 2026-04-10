import { describe, it, expect } from 'vitest';
import { renderDiagramToPngBuffer, renderDiagramToSvgParts } from './index.js';

const minimalTheme = {
  baseTheme: {
    canvas: { padding: 24, background: '#fff' },
    node: {
      paddingX: 12,
      paddingY: 10,
      minWidth: 48,
      minHeight: 36,
      maxWidth: 320,
      wrapPolicy: 'wrap',
      fill: '#f4f4f5',
      stroke: '#27272a',
      borderWidth: 1,
      borderRadius: 6,
    },
    font: {
      family: 'system-ui',
      titlePx: 14,
      bodyPx: 12,
      lineHeightRatio: 1.28,
      colorBody: '#18181b',
    },
    edge: { strokeWidth: 2, color: '#27272a' },
    edgeLabel: { paddingX: 8, paddingY: 4, radius: 8, maxWidth: 200, fontPx: 11, wrapPolicy: 'wrap', fill: '#fff', stroke: '#a1a1aa' },
    layout: { rankSep: 56, nodeSep: 40 },
  },
  name: 'test',
  scope: 'flowchart',
  templateVersion: 1,
};

describe('renderer-node png', () => {
  it('renderDiagramToSvgParts devolve svg com dimensões', () => {
    const { svg, layout } = renderDiagramToSvgParts({
      source: 'graph TD\nA["x"] --> B["y"]\n',
      template: minimalTheme,
    });
    expect(svg).toContain('<svg');
    expect(layout.canvasW).toBeGreaterThan(0);
    expect(layout.canvasH).toBeGreaterThan(0);
  });

  it('renderDiagramToPngBuffer gera PNG válido', async () => {
    const buf = await renderDiagramToPngBuffer(
      {
        source: 'graph TD\nA["x"] --> B["y"]\n',
        template: minimalTheme,
      },
      { scale: 1 },
    );
    expect(buf.length).toBeGreaterThan(100);
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
  });
});
