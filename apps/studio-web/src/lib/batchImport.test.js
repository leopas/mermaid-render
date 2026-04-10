import { describe, it, expect } from 'vitest';
import {
  normalizeImportedFileName,
  ensureUniqueDiagramName,
  validateMmdSource,
  importEntries,
} from './batchImport.js';
import { buildRenderSnapshot } from '@mermaid-studio/template-engine';
import { DEFAULT_STUDIO_TEMPLATE } from '../defaultTemplate.js';

const snap = buildRenderSnapshot({
  template: DEFAULT_STUDIO_TEMPLATE,
  overridePatch: {},
});

describe('batchImport', () => {
  it('normalizeImportedFileName sanea o nome', () => {
    expect(normalizeImportedFileName('C:\\\\x\\\\fluxo.mmd')).toBe('fluxo.mmd');
    expect(normalizeImportedFileName('weird<>name.mmd')).toContain('.mmd');
  });

  it('ensureUniqueDiagramName adiciona índice em duplicados', () => {
    const used = new Set(['a.mmd']);
    expect(ensureUniqueDiagramName('a.mmd', used)).toBe('a-2.mmd');
    used.add('a-2.mmd');
    expect(ensureUniqueDiagramName('a.mmd', used)).toBe('a-3.mmd');
  });

  it('validateMmdSource marca vazio', () => {
    expect(validateMmdSource('', []).ok).toBe(false);
    expect(validateMmdSource('   \n', []).ok).toBe(false);
  });

  it('validateMmdSource aceita flowchart válido', () => {
    const r = validateMmdSource('graph TD\nA --> B\n', []);
    expect(r.ok).toBe(true);
  });

  it('validateMmdSource aceita cabeçalho flowchart LR', () => {
    const r = validateMmdSource('flowchart LR\nA --> B\n', []);
    expect(r.ok).toBe(true);
    expect(r.kind).toBe('flowchart');
  });

  it('validateMmdSource aceita sequenceDiagram como tipo suportado', () => {
    const r = validateMmdSource('sequenceDiagram\nAlice->>Bob: hi\n', []);
    expect(r.ok).toBe(true);
    expect(r.kind).toBe('sequence');
  });

  it('validateMmdSource mostra mensagem amigável para tipos não suportados', () => {
    const r = validateMmdSource('classDiagram\nA <|-- B\n', []);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('classDiagram');
    expect(r.message).toContain('flowchart');
  });

  it('importEntries não interrompe por um erro', async () => {
    const used = new Set();
    const out = await importEntries(
      [
        { name: 'ok.mmd', read: async () => 'graph TD\nX --> Y\n' },
        { name: 'bad.mmd', read: async () => '' },
        { name: 'ugly.mmd', read: async () => 'graph oops\n' },
      ],
      used,
      snap,
    );
    expect(out).toHaveLength(3);
    expect(out.filter((d) => d.status === 'ready')).toHaveLength(1);
    expect(out.filter((d) => d.status === 'error')).toHaveLength(2);
  });

  it('importEntries marca engine sequence-diagram para sequenceDiagram válido', async () => {
    const used = new Set();
    const [d] = await importEntries(
      [{ name: 'seq.mmd', read: async () => 'sequenceDiagram\nAlice->>Bob: Hi\n' }],
      used,
      snap,
    );
    expect(d.status).toBe('ready');
    expect(d.engine).toBe('sequence-diagram');
  });

  it('importa 50 entradas sintéticas sem falhas', async () => {
    const used = new Set();
    const entries = Array.from({ length: 50 }, (_, i) => ({
      name: `bulk-${i}.mmd`,
      read: async () => 'graph TD\nX --> Y\n',
    }));
    const out = await importEntries(entries, used, snap);
    expect(out).toHaveLength(50);
    expect(out.every((d) => d.status === 'ready')).toBe(true);
  });

  it('diagrama ready recebe template default clonado', async () => {
    const used = new Set();
    const [d] = await importEntries(
      [{ name: 'solo.mmd', read: async () => 'graph TD\nA --> B\n' }],
      used,
      snap,
    );
    expect(d.status).toBe('ready');
    expect(d.templateId).toBe('default');
    expect(d.overridePatch).toEqual({});
    expect(d.effectiveTheme).not.toBe(snap.effectiveTheme);
    expect(d.effectiveTheme.baseTheme).toEqual(snap.effectiveTheme.baseTheme);
  });
});
