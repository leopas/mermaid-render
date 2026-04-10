import { describe, it, expect } from 'vitest';
import { sanitizeExportStem, normalizeExportSuffix, allocateExportStem } from './exportNaming.js';

describe('exportNaming', () => {
  it('sanitizeExportStem remove extensão e caracteres inseguros', () => {
    expect(sanitizeExportStem('fluxo/a.mmd')).toBe('fluxo_a');
    expect(sanitizeExportStem('x.mmd')).toBe('x');
  });

  it('regressão: caminho de ficheiro longo saneado para stem estável', () => {
    const long =
      'C:\\Users\\Developer\\Projects\\mermaid-studio-industrial\\src\\components\\' +
      'VeryLongComponentNameThatCouldBeAFile.mmd';
    const stem = sanitizeExportStem(long);
    expect(stem.length).toBeGreaterThan(20);
    expect(stem).not.toMatch(/[<>*|?:%]/);
    expect(stem.endsWith('.mmd')).toBe(false);
  });

  it('normalizeExportSuffix', () => {
    expect(normalizeExportSuffix('  v1 ')).toBe('v1');
    expect(normalizeExportSuffix('a/b')).toBe('a_b');
  });

  it('allocateExportStem colisões', () => {
    const used = new Set();
    expect(allocateExportStem('a', '', used)).toBe('a');
    expect(allocateExportStem('a', '', used)).toBe('a-2');
    expect(allocateExportStem('b', 'v1', used)).toBe('b--v1');
    expect(allocateExportStem('b', 'v1', used)).toBe('b--v1-2');
  });
});
