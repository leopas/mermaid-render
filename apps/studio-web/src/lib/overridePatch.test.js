import { describe, it, expect } from 'vitest';
import {
  clonePatch,
  isPatchNonEmpty,
  isPathOverridden,
  setPathInPatch,
  deletePathFromPatch,
  clearPatch,
} from './overridePatch.js';

describe('overridePatch', () => {
  it('isPatchNonEmpty', () => {
    expect(isPatchNonEmpty({})).toBe(false);
    expect(isPatchNonEmpty({ node: {} })).toBe(false);
    expect(isPatchNonEmpty({ node: { fill: '#000' } })).toBe(true);
  });

  it('isPathOverridden', () => {
    const p = { node: { fill: '#abc' } };
    expect(isPathOverridden(p, 'node', 'fill')).toBe(true);
    expect(isPathOverridden(p, 'node', 'border')).toBe(false);
    expect(isPathOverridden({}, 'node', 'fill')).toBe(false);
  });

  it('setPathInPatch imutável', () => {
    const a = { node: { fill: '#1' } };
    const b = setPathInPatch(a, 'node', 'border', '#2');
    expect(a.node.border).toBeUndefined();
    expect(b.node.fill).toBe('#1');
    expect(b.node.border).toBe('#2');
  });

  it('deletePathFromPatch remove e poda secção vazia', () => {
    const a = { node: { fill: '#1', border: '#2' } };
    const b = deletePathFromPatch(a, 'node', 'fill');
    expect(b.node.fill).toBeUndefined();
    expect(b.node.border).toBe('#2');
    const c = deletePathFromPatch(b, 'node', 'border');
    expect(c.node).toBeUndefined();
  });

  it('clearPatch devolve objeto vazio quando havia dados', () => {
    const p = { layout: { nodeGap: 8 } };
    expect(clearPatch(p)).toEqual({});
  });

  it('clonePatch', () => {
    const p = { node: { fill: 'x' } };
    const c = clonePatch(p);
    expect(c).toEqual(p);
    expect(c.node).not.toBe(p.node);
  });
});
