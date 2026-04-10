import { describe, it, expect } from 'vitest';
import { renderDiagram } from './index.js';

const SAMPLE = `graph TD
  A["API"] --> B["Base de dados"]
  B -->|"consulta"| C["Cache"]
`;

describe('renderDiagram', () => {
  it('retorna ast, layout, svg e diagnostics', () => {
    const r = renderDiagram({ source: SAMPLE });
    expect(r.ast.direction).toBe('TD');
    expect(r.layout.nodes.length).toBe(3);
    expect(r.svg.startsWith('<svg ')).toBe(true);
    expect(r.svg.endsWith('</svg>')).toBe(true);
    expect(Array.isArray(r.diagnostics)).toBe(true);
  });

  it('SVG determinístico para o mesmo input', () => {
    const a = renderDiagram({ source: SAMPLE }).svg;
    const b = renderDiagram({ source: SAMPLE }).svg;
    expect(a).toBe(b);
  });

  it('SVG contém elementos esperados', () => {
    const { svg } = renderDiagram({ source: SAMPLE });
    expect(svg).toContain('<rect');
    expect(svg).toContain('<path');
    expect(svg).toContain('<text');
    expect(svg).toContain('consulta');
    expect(svg).toContain('viewBox=');
  });
});
