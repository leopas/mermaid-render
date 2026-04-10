/**
 * Regressão CRP-003 — autosize / wrap / overflow:
 * - Nó 1 linha curta; 3 linhas técnicas; caminho longo; palavra única enorme
 * - Edge curta / longa; maxNodeWidth pequeno; wrapPolicy expand
 * Critério: conteúdo cabe na caixa interior (mesma função de medição que o layout).
 */

import { describe, it, expect } from 'vitest';
import { renderDiagram } from './index.js';
import { parseFlowchart } from './parser.js';
import { resolveTheme, buildLayout } from './layout.js';
import { measureLineWidth } from './textMeasure.js';
import { measureAndFitLabel } from './wrap.js';
import { layoutEdgeLabel } from './edgeLabelLayout.js';

const FF = 'system-ui, Segoe UI, sans-serif';

/**
 * @param {{ w: number, h: number, lines: string[], lineHeightPx: number }} node
 * @param {number} padX
 * @param {number} padY
 * @param {number} bodyPx
 */
function assertNodeTextInsideBox(node, padX, padY, bodyPx) {
  const ml = (s) => measureLineWidth(s, { fontSize: bodyPx, fontFamily: FF });
  const innerW = node.w - 2 * padX;
  const innerH = node.h - 2 * padY;
  const needH = node.lines.length * node.lineHeightPx;
  expect(needH).toBeLessThanOrEqual(innerH + 2);
  for (const ln of node.lines) {
    expect(ml(ln)).toBeLessThanOrEqual(innerW + 3);
  }
}

/**
 * @param {{ w: number, h: number, fittedLines: string[], lineHeightPx: number }} box
 * @param {number} padX
 * @param {number} padY
 * @param {number} bodyPx
 */
function assertEdgeLabelInsideBox(box, padX, padY, bodyPx) {
  const ml = (s) => measureLineWidth(s, { fontSize: bodyPx, fontFamily: FF });
  const bw = box.w ?? box.width;
  const bh = box.h ?? box.height;
  const innerW = bw - 2 * padX;
  const innerH = bh - 2 * padY;
  expect(box.fittedLines.length * box.lineHeightPx).toBeLessThanOrEqual(innerH + 2);
  for (const ln of box.fittedLines) {
    expect(ml(ln)).toBeLessThanOrEqual(innerW + 3);
  }
}

describe('CRP-003 measureAndFitLabel', () => {
  it('nó com 1 linha curta', () => {
    const r = measureAndFitLabel({
      lines: ['OK'],
      fontFamily: FF,
      titleSize: 16,
      bodySize: 14,
      paddingX: 12,
      paddingY: 10,
      maxWidth: 200,
      wrapPolicy: 'wrap',
    });
    expect(r.fittedLines).toEqual(['OK']);
    expect(r.overflowPolicyApplied).toBe('wrap');
  });

  it('nó com 3 linhas técnicas', () => {
    const r = measureAndFitLabel({
      lines: ['GET /api/v1/users', 'Authorization: Bearer', 'Content-Type: application/json'],
      fontFamily: FF,
      titleSize: 16,
      bodySize: 13,
      paddingX: 10,
      paddingY: 8,
      maxWidth: 400,
      wrapPolicy: 'wrap',
    });
    expect(r.fittedLines.length).toBeGreaterThanOrEqual(3);
  });

  it('caminho longo sem espaços: uma palavra → expand (CRP regra 5)', () => {
    const path = 'C:/Projetos/mermaid-render/packages/renderer-core/src/wrap.js';
    const r = measureAndFitLabel({
      lines: [path],
      fontFamily: FF,
      titleSize: 16,
      bodySize: 14,
      paddingX: 12,
      paddingY: 10,
      maxWidth: 120,
      wrapPolicy: 'wrap',
    });
    expect(r.fittedLines.length).toBe(1);
    expect(r.overflowPolicyApplied).toBe('expand');
    const inner = r.width - 24;
    expect(measureLineWidth(path, { fontSize: 14, fontFamily: FF })).toBeLessThanOrEqual(inner + 3);
  });

  it('palavra única enorme → expand', () => {
    const word = 'x'.repeat(80);
    const r = measureAndFitLabel({
      lines: [word],
      fontFamily: FF,
      titleSize: 16,
      bodySize: 14,
      paddingX: 8,
      paddingY: 8,
      maxWidth: 60,
      wrapPolicy: 'wrap',
    });
    expect(r.overflowPolicyApplied).toBe('expand');
    const inner = r.width - 16;
    expect(measureLineWidth(word, { fontSize: 14, fontFamily: FF })).toBeLessThanOrEqual(inner + 3);
  });

  it('template wrapPolicy = expand', () => {
    const long = 'aaa bbb ccc ddd eee fff ggg hhh iii jjj';
    const r = measureAndFitLabel({
      lines: [long],
      fontFamily: FF,
      titleSize: 16,
      bodySize: 14,
      paddingX: 10,
      paddingY: 10,
      maxWidth: 40,
      wrapPolicy: 'expand',
    });
    expect(r.fittedLines).toEqual([long]);
    expect(r.overflowPolicyApplied).toBe('expand');
  });
});

describe('CRP-003 layoutEdgeLabel', () => {
  it('edge label curta', () => {
    const r = layoutEdgeLabel({
      text: 'sim',
      fontFamily: FF,
      bodySize: 12,
      paddingX: 8,
      paddingY: 4,
      maxWidth: 160,
      wrapPolicy: 'wrap',
    });
    expect(r.fittedLines.join('')).toContain('sim');
    assertEdgeLabelInsideBox(r, 8, 4, 12);
  });

  it('edge label longa com quebra', () => {
    const r = layoutEdgeLabel({
      text: 'Este é um rótulo de aresta deliberadamente comprido para forçar várias linhas no encaixe.',
      fontFamily: FF,
      bodySize: 11,
      paddingX: 8,
      paddingY: 4,
      maxWidth: 90,
      wrapPolicy: 'wrap',
    });
    expect(r.fittedLines.length).toBeGreaterThan(1);
    assertEdgeLabelInsideBox(r, 8, 4, 11);
  });
});

describe('CRP-003 buildLayout + tema', () => {
  it('maxNodeWidth pequeno', () => {
    const ast = parseFlowchart(
      `graph TD
      N["${'palavra '.repeat(15)}"]
      `,
      [],
    );
    const theme = resolveTheme(
      { baseTheme: { node: { maxWidth: 70, paddingX: 10, paddingY: 8 } } },
      {},
    );
    const L = buildLayout(ast, theme);
    const n = L.nodes.find((x) => x.id === 'N');
    expect(n).toBeDefined();
    assertNodeTextInsideBox(n, 10, 8, theme.font.bodyPx);
  });

  it('diagrama completo: nós e caixas de edge não estouram', () => {
    const src = `graph TD
    A["Curto"] -->|"ok"| B["Linha1\\nLinha2\\nLinha3"]
    B -->|"texto longo na aresta para teste de caixa"| C["Fim"]
    `;
    const r = renderDiagram({ source: src });
    const theme = resolveTheme({}, {});
    const px = Number(theme.node.paddingX) || 12;
    const py = Number(theme.node.paddingY) || 10;
    const bodyPx = Number(theme.font.bodyPx) || 14;
    for (const n of r.layout.nodes) {
      assertNodeTextInsideBox(n, px, py, bodyPx);
    }
    const epadX = Number(theme.edgeLabel.paddingX) || 8;
    const epadY = Number(theme.edgeLabel.paddingY) || 4;
    const efs = Number(theme.edgeLabel.fontPx) || Math.max(10, bodyPx - 2);
    for (const e of r.layout.edges) {
      if (e.labelLayout) {
        assertEdgeLabelInsideBox(e.labelLayout, epadX, epadY, efs);
      }
    }
    expect(r.svg).toContain('<rect');
    expect(r.svg).toContain('Linha1');
  });
});
