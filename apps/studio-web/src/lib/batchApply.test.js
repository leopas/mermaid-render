import { describe, it, expect } from 'vitest';
import { resolveBatchTargetIds, describeBatchApplyImpact } from './batchApply.js';

const diagrams = [
  { id: 'a', status: 'ready', overridePatch: {} },
  { id: 'b', status: 'ready', overridePatch: { node: { fill: '#111' } } },
  { id: 'c', status: 'error', overridePatch: {} },
];

describe('batchApply', () => {
  it('resolveBatchTargetIds — all devolve todos os ids', () => {
    expect(resolveBatchTargetIds(diagrams, 'all', [])).toEqual(['a', 'b', 'c']);
  });

  it('resolveBatchTargetIds — selected respeita multi-seleção', () => {
    expect(resolveBatchTargetIds(diagrams, 'selected', ['b', 'c'])).toEqual(['b', 'c']);
  });

  it('describeBatchApplyImpact — skipped e overrides', () => {
    const r = describeBatchApplyImpact(diagrams, ['a', 'b', 'c'], 'keep');
    expect(r.totalInScope).toBe(3);
    expect(r.readyCount).toBe(2);
    expect(r.skippedNotReady).toBe(1);
    expect(r.diagramsWithOverrides).toBe(1);
    expect(r.needsClearConfirm).toBe(false);
  });

  it('describeBatchApplyImpact — clear com overrides pede confirmação', () => {
    const r = describeBatchApplyImpact(diagrams, ['a', 'b'], 'clear');
    expect(r.needsClearConfirm).toBe(true);
  });
});
