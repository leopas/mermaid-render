/**
 * Regressões CRP-013 — overflow / labels “reais”:
 * rótulo de nó com caminho de ficheiro muito longo (Windows-style).
 */

import { describe, it, expect } from 'vitest';
import { renderDiagram } from './index.js';
import { resolveTheme } from './layout.js';
import { measureLineWidth } from './textMeasure.js';

const FF = 'system-ui, Segoe UI, sans-serif';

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

describe('CRP-013 regressão overflow', () => {
  it('nó com caminho de ficheiro longo não estoura a caixa', () => {
    const segment = 'VeryLongFolderName';
    const longPath = `C:\\\\Users\\\\Dev\\\\${`${segment}\\\\`.repeat(12)}diagram-final.mmd`;
    const src = `graph TD\n  P["${longPath.replace(/"/g, "'")}"]\n`;
    const r = renderDiagram({ source: src });
    const theme = resolveTheme({}, {});
    const px = Number(theme.node.paddingX) || 12;
    const py = Number(theme.node.paddingY) || 10;
    const bodyPx = Number(theme.font.bodyPx) || 14;
    const n = r.layout.nodes.find((x) => x.id === 'P');
    expect(n).toBeDefined();
    assertNodeTextInsideBox(n, px, py, bodyPx);
    expect(r.svg).toContain('<svg');
  });
});
