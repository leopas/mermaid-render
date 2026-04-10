import { parseFlowchart } from '@mermaid-studio/renderer-core';
import { assertValidStudioDiagram } from '@mermaid-studio/shared-schemas';

/**
 * jsdom por vezes devolve string vazia em `file.text()`; usa arrayBuffer como fallback.
 * @param {File} file
 */
export async function readFileAsString(file) {
  if (typeof file.text === 'function') {
    const t = await file.text();
    if (t.length > 0 || file.size === 0) return t;
  }
  const buf = await file.arrayBuffer();
  return new TextDecoder('utf-8').decode(buf);
}

/** @param {string} fileName */
export function normalizeImportedFileName(fileName) {
  const base = String(fileName).split(/[/\\]/).pop() || 'diagrama.mmd';
  const cleaned = base.replace(/[^\w.\-()\s\u00C0-\u024F]/gi, '_').trim();
  return cleaned.toLowerCase().endsWith('.mmd') ? cleaned : `${cleaned || 'diagrama'}.mmd`;
}

/**
 * Evita colisão: `ficheiro.mmd`, `ficheiro-2.mmd`, …
 * @param {string} name
 * @param {Set<string>} used
 */
export function ensureUniqueDiagramName(name, used) {
  const n = normalizeImportedFileName(name);
  if (!used.has(n)) return n;
  const stem = n.replace(/\.mmd$/i, '');
  let i = 2;
  let candidate = `${stem}-${i}.mmd`;
  while (used.has(candidate)) {
    i += 1;
    candidate = `${stem}-${i}.mmd`;
  }
  return candidate;
}

/**
 * @param {string} source
 * @param {unknown[]} diagnostics
 */
export function validateMmdSource(source, diagnostics) {
  if (typeof source !== 'string' || source.trim() === '') {
    return { ok: false, kind: 'unknown', message: 'Arquivo vazio ou só com espaços' };
  }
  const firstLine = source
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .find((ln) => ln.length > 0);
  const firstToken = firstLine ? firstLine.split(/\s+/)[0] : '';
  if (firstToken === 'sequenceDiagram') {
    return { ok: true, kind: 'sequence' };
  }
  if (
    [
      'classDiagram',
      'stateDiagram',
      'stateDiagram-v2',
      'erDiagram',
      'journey',
      'gantt',
      'pie',
      'quadrantChart',
      'requirementDiagram',
      'gitGraph',
      'mindmap',
      'timeline',
      'sankey-beta',
      'xychart-beta',
      'block-beta',
      'packet-beta',
      'architecture-beta',
      'kanban',
    ].includes(firstToken)
  ) {
    return {
      ok: false,
      message:
        `\`${firstToken}\` ainda não é suportado no MVP. Use flowchart (graph|flowchart TD, LR, BT, RL) ou sequenceDiagram.`,
      kind: 'unsupported',
    };
  }
  try {
    parseFlowchart(source, diagnostics);
    return { ok: true, kind: 'flowchart' };
  } catch (e) {
    const msg =
      typeof e === 'object' && e !== null && 'message' in e
        ? String(/** @type {{ message: string }} */ (e).message)
        : String(e);
    return { ok: false, kind: 'unknown', message: msg };
  }
}

/**
 * @param {{ name: string, read: () => Promise<string> }} entry
 * @param {Set<string>} usedNames
 * @param {{ effectiveTheme: object }} defaultSnapshot
 */
export async function entryToDiagram(entry, usedNames, defaultSnapshot) {
  const rawName = entry.name;
  const uniqueName = ensureUniqueDiagramName(rawName, usedNames);
  usedNames.add(uniqueName);

  let source = '';
  try {
    source = await entry.read();
  } catch {
    return {
      id: crypto.randomUUID(),
      name: uniqueName,
      source: '',
      status: 'error',
      errorMessage: 'Não foi possível ler o arquivo',
      effectiveTheme: null,
      templateId: null,
      overridePatch: {},
    };
  }

  const diagnostics = [];
  const v = validateMmdSource(source, diagnostics);

  if (!v.ok) {
    return assertValidStudioDiagram({
      id: crypto.randomUUID(),
      name: uniqueName,
      source,
      engine: 'industrial-flowchart',
      status: 'error',
      errorMessage: v.message,
      effectiveTheme: null,
      templateId: null,
      overridePatch: {},
    });
  }
  const engine = v.kind === 'sequence' ? 'sequence-diagram' : 'industrial-flowchart';

  return assertValidStudioDiagram({
    id: crypto.randomUUID(),
    name: uniqueName,
    source,
    engine,
    status: 'ready',
    errorMessage: undefined,
    effectiveTheme: structuredClone(defaultSnapshot.effectiveTheme),
    templateId: 'default',
    overridePatch: {},
    templateVersion: defaultSnapshot.effectiveTheme.templateVersion,
  });
}

/**
 * @param {File[]} files
 * @param {string[]} existingNames
 * @param {{ effectiveTheme: object }} defaultSnapshot
 */
export async function importMmdFiles(files, existingNames, defaultSnapshot) {
  const used = new Set(existingNames.map((n) => normalizeImportedFileName(n)));
  const mmdFiles = files.filter((f) => f.name.toLowerCase().endsWith('.mmd'));
  const entries = mmdFiles.map((file) => ({
    name: file.name,
    read: () => readFileAsString(file),
  }));
  return importEntries(entries, used, defaultSnapshot);
}

/**
 * @param {{ name: string, read: () => Promise<string> }[]} entries
 * @param {Set<string>} usedNames
 * @param {{ effectiveTheme: object }} defaultSnapshot
 */
export async function importEntries(entries, usedNames, defaultSnapshot) {
  const out = [];
  for (const e of entries) {
    if (!e.name.toLowerCase().endsWith('.mmd')) continue;
    out.push(await entryToDiagram(e, usedNames, defaultSnapshot));
  }
  return out;
}
