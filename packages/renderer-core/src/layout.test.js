import { describe, it, expect } from 'vitest';
import { parseFlowchart } from './parser.js';
import { resolveTheme, buildLayout } from './layout.js';

describe('buildLayout', () => {
  it('não sobrepõe dois nós em sequência simples TD', () => {
    const ast = parseFlowchart(
      `graph TD
      A["A"] --> B["B"]
      `,
      [],
    );
    const theme = resolveTheme({}, {});
    const L = buildLayout(ast, theme);
    const a = L.nodes.find((n) => n.id === 'A');
    const b = L.nodes.find((n) => n.id === 'B');
    expect(a && b).toBeTruthy();
    const overlapX = !(a.x + a.w <= b.x || b.x + b.w <= a.x);
    const overlapY = !(a.y + a.h <= b.y || b.y + b.h <= a.y);
    expect(overlapX && overlapY).toBe(false);
  });

  it('aplica rankSep e padding do template', () => {
    const ast = parseFlowchart(
      `graph TD
      A["A"] --> B["B"]
      `,
      [],
    );
    const theme = resolveTheme(
      { baseTheme: { layout: { rankSep: 100 }, canvas: { padding: 40 } } },
      {},
    );
    const L = buildLayout(ast, theme);
    expect(L.canvasW).toBeGreaterThan(80);
    expect(L.canvasH).toBeGreaterThan(80);
  });
});
