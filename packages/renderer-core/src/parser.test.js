import { describe, it, expect } from 'vitest';
import { parseFlowchart } from './parser.js';
import { ErrorCodes, RenderError } from './errors.js';

describe('parseFlowchart', () => {
  it('parseia graph TD, nós e arestas', () => {
    const src = `graph TD
    A["Alpha"] --> B["Beta"]
    B -->|"ok"| C["Gamma"]
    `;
    const d = [];
    const ast = parseFlowchart(src, d);
    expect(ast.direction).toBe('TD');
    expect(ast.nodes.map((n) => n.id).sort()).toEqual(['A', 'B', 'C']);
    expect(ast.edges).toHaveLength(2);
    expect(ast.edges[0]).toMatchObject({ from: 'A', to: 'B', dashed: false });
    expect(ast.edges[1]).toMatchObject({ from: 'B', to: 'C', label: 'ok' });
  });

  it('suporta cadeia A --> B --> C', () => {
    const src = `graph LR
    A --> B --> C
    `;
    const ast = parseFlowchart(src, []);
    expect(ast.edges).toHaveLength(2);
    expect(ast.edges[0]).toMatchObject({ from: 'A', to: 'B' });
    expect(ast.edges[1]).toMatchObject({ from: 'B', to: 'C' });
  });

  it('aceita cabeçalho flowchart LR', () => {
    const src = `flowchart LR
    A --> B
    `;
    const ast = parseFlowchart(src, []);
    expect(ast.direction).toBe('LR');
    expect(ast.edges).toHaveLength(1);
  });

  it('suporta --- tracejado', () => {
    const src = `graph TD
    A --- B
    `;
    const ast = parseFlowchart(src, []);
    expect(ast.edges[0]).toMatchObject({ from: 'A', to: 'B', dashed: true });
  });

  it('ignora subgraph e comentários', () => {
    const src = `graph TD
    %% comentário
    subgraph x
    A["A"]
    end
    A --> B
    `;
    const ast = parseFlowchart(src, []);
    expect(ast.nodes.some((n) => n.id === 'A')).toBe(true);
    expect(ast.nodes.some((n) => n.id === 'B')).toBe(true);
  });

  it('nós implícitos nas arestas', () => {
    const src = `graph TD
    X --> Y
    `;
    const ast = parseFlowchart(src, []);
    expect(ast.nodes.map((n) => n.id).sort()).toEqual(['X', 'Y']);
    expect(ast.nodes.find((n) => n.id === 'X')?.label).toBe('X');
  });

  it('lança EMPTY_SOURCE', () => {
    expect(() => parseFlowchart('', [])).toThrow(RenderError);
    try {
      parseFlowchart('   \n', []);
    } catch (e) {
      expect(e.code).toBe(ErrorCodes.EMPTY_SOURCE);
    }
  });

  it('lança MISSING_GRAPH_HEADER', () => {
    expect(() => parseFlowchart('A --> B', [])).toThrow(RenderError);
  });

  it('lança NO_NODES', () => {
    const src = `graph TD
    %% só comentário
    `;
    expect(() => parseFlowchart(src, [])).toThrow(RenderError);
    try {
      parseFlowchart(src, []);
    } catch (e) {
      expect(e.code).toBe(ErrorCodes.NO_NODES);
    }
  });

  it('newlines em label via escape \\n numa linha física', () => {
    const src = `graph TD
    B["Linha1\\nLinha2\\nLinha3"]
    `;
    const ast = parseFlowchart(src, []);
    const b = ast.nodes.find((n) => n.id === 'B');
    expect(b?.lines).toEqual(['Linha1', 'Linha2', 'Linha3']);
  });

  it('AST estável: ids e arestas ordenados', () => {
    const src = `graph TD
    Z["z"] --> A["a"]
    M["m"]
    `;
    const ast = parseFlowchart(src, []);
    expect(ast.nodes.map((n) => n.id).join(',')).toBe('A,M,Z');
  });
});
