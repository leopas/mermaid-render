import { describe, it, expect } from 'vitest';
import { renderDiagram } from './index.js';
import { computeEdgePathModels } from './edgePaths.js';

describe('computeEdgePathModels', () => {
  it('fan-out LR produz paths diferentes (não todas retas idênticas)', () => {
    const src = `graph LR
A --> B
A --> C
`;
    const { layout } = renderDiagram({ source: src });
    const models = computeEdgePathModels(layout);
    expect(models).toHaveLength(2);
    expect(models[0]?.d).toBeTruthy();
    expect(models[1]?.d).toBeTruthy();
    expect(models[0].d).not.toBe(models[1].d);
  });

  it('arestas duplicadas mesmo par recebe stagger no eixo principal', () => {
    const src = `graph LR
A --> B
A --> B
`;
    const { layout } = renderDiagram({ source: src });
    const models = computeEdgePathModels(layout);
    expect(models).toHaveLength(2);
    expect(models[0]?.d).toBeTruthy();
    expect(models[1]?.d).toBeTruthy();
    expect(models[0].d).not.toBe(models[1].d);
  });

  it('TD usa quebras ortogonais quando nós desalinhados em X', () => {
    const src = `graph TD
A --> B
A --> C
`;
    const { layout } = renderDiagram({ source: src });
    const models = computeEdgePathModels(layout);
    const d0 = models[0]?.d ?? '';
    expect(d0.split('L').length).toBeGreaterThanOrEqual(2);
  });
});
