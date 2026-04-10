/**
 * Subset flowchart: graph|flowchart TD|LR|TB|RL|BT, ID["label"], -->, ---, |label|.
 * Ignora subgraph/end/classDef/style/click e comentários %%.
 */

import { ErrorCodes, RenderError } from './errors.js';

const IGNORE_LINE = /^\s*(subgraph\b|end\b|classDef\b|style\b|click\b)/i;

/** @param {string} line */
function stripLineComment(line) {
  const i = line.indexOf('%%');
  return i >= 0 ? line.slice(0, i) : line;
}

/**
 * @param {string} source
 * @returns {string[]}
 */
function normalizeLines(source) {
  return source.replace(/\r\n/g, '\n').split('\n');
}

/** @param {string} label */
function unescapeLabel(label) {
  return label.replace(/\\"/g, '"').replace(/\\n/g, '\n');
}

/**
 * @param {string} line
 * @returns {{ id: string, label: string } | null}
 */
function parseNodeDef(line) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*\[\s*"((?:[^"\\]|\\.)*)"\s*\]\s*$/);
  if (!m) return null;
  return { id: m[1], label: unescapeLabel(m[2]) };
}

/**
 * @param {string} line
 * @returns {{ from: string, to: string, label: string | null, dashed: boolean }[]}
 */
function parseDirectedChain(line) {
  const edges = [];
  let rest = line.trim();

  while (rest) {
    const m = rest.match(
      /^([A-Za-z_][A-Za-z0-9_]*)\s*-->\s*(?:\|"((?:[^"\\]|\\.)*)"\|\s*)?([A-Za-z_][A-Za-z0-9_]*)/,
    );
    if (!m) break;

    edges.push({
      from: m[1],
      to: m[3],
      label: m[2] ? unescapeLabel(m[2]) : null,
      dashed: false,
    });

    rest = rest.slice(m[0].length).trim();
    if (rest.startsWith('-->')) {
      rest = `${m[3]} ${rest}`;
    } else {
      break;
    }
  }

  return edges;
}

/**
 * @param {string} line
 * @returns {{ from: string, to: string, label: string | null, dashed: boolean }[]}
 */
function parseDashedEdge(line) {
  const m = line.match(
    /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*---\s*(?:\|"((?:[^"\\]|\\.)*)"\|\s*)?([A-Za-z_][A-Za-z0-9_]*)\s*$/,
  );
  if (!m) return [];
  return [
    {
      from: m[1],
      to: m[3],
      label: m[2] ? unescapeLabel(m[2]) : null,
      dashed: true,
    },
  ];
}

/**
 * @param {string} stmt
 * @returns {{ from: string, to: string, label: string | null, dashed: boolean }[]}
 */
function parseEdgesInStatement(stmt) {
  const t = stmt.trim();
  if (t.includes('-->')) return parseDirectedChain(t);
  if (t.includes('---')) return parseDashedEdge(t);
  return [];
}

/**
 * Remove `ID["label"]` inline e devolve texto só com IDs (para arestas na mesma linha).
 * @param {string} stmt
 * @param {Map<string, string>} into
 */
function stripInlineNodeLabels(stmt, into) {
  return stmt.replace(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\[\s*"((?:[^"\\]|\\.)*)"\s*\]/g, (_, id, lab) => {
    into.set(id, unescapeLabel(lab));
    return id;
  });
}

/**
 * @param {string} source
 * @param {{ code: string, message: string, line?: number }[]} diagnostics
 */
export function parseFlowchart(source, diagnostics) {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new RenderError(ErrorCodes.EMPTY_SOURCE, 'Fonte vazia');
  }

  const lines = normalizeLines(source);
  let direction = 'TD';
  let headerFound = false;
  /** @type {{ id: string, label: string }[]} */
  const nodeDefs = [];
  /** @type {{ from: string, to: string, label: string | null, dashed: boolean }[]} */
  const edges = [];
  /** @type {Map<string, string>} */
  const inlineLabels = new Map();

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = stripLineComment(raw).trim();
    if (!line) continue;

    if (IGNORE_LINE.test(line)) continue;

    const gh = line.match(/^\s*(?:graph|flowchart)\s+(TD|LR|TB|RL|BT)\s*$/i);
    if (gh) {
      direction = gh[1].toUpperCase();
      headerFound = true;
      continue;
    }

    if (!headerFound) {
      throw new RenderError(
        ErrorCodes.MISSING_GRAPH_HEADER,
        'Cabeçalho graph|flowchart TD|LR|TB|RL|BT em falta',
        {
        line: i + 1,
        },
      );
    }

    const stmts = line.includes(';')
      ? line
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)
      : [line];

    for (const stmt of stmts) {
      const node = parseNodeDef(stmt);
      if (node) {
        nodeDefs.push(node);
        continue;
      }

      const perStmt = new Map();
      const cleaned = stripInlineNodeLabels(stmt, perStmt);
      for (const [id, lab] of perStmt) {
        inlineLabels.set(id, lab);
      }
      const trimmedClean = cleaned.trim();

      const single = trimmedClean.match(/^([A-Za-z_][A-Za-z0-9_]*)$/);
      if (single && perStmt.has(single[1])) {
        nodeDefs.push({ id: single[1], label: perStmt.get(single[1]) ?? single[1] });
        continue;
      }

      const es = parseEdgesInStatement(trimmedClean);
      if (es.length > 0) {
        edges.push(...es);
        continue;
      }

      if (/^\s*(?:graph|flowchart)\s+/i.test(stmt)) {
        diagnostics.push({
          code: 'IGNORED',
          message: 'Segundo cabeçalho graph|flowchart ignorado',
          line: i + 1,
        });
      }
    }
  }

  if (!headerFound) {
    throw new RenderError(ErrorCodes.MISSING_GRAPH_HEADER, 'Cabeçalho graph|flowchart TD|LR|TB|RL|BT em falta');
  }

  /** @type {Map<string, string>} */
  const labels = new Map();
  for (const { id, label } of nodeDefs) {
    labels.set(id, label);
  }
  for (const [id, lab] of inlineLabels) {
    if (!labels.has(id)) labels.set(id, lab);
  }

  for (const e of edges) {
    if (!labels.has(e.from)) labels.set(e.from, e.from);
    if (!labels.has(e.to)) labels.set(e.to, e.to);
  }

  if (labels.size === 0) {
    throw new RenderError(ErrorCodes.NO_NODES, 'Diagrama sem nós');
  }

  /** @type {{ id: string, label: string, lines: string[] }[]} */
  const nodes = [...labels.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, label]) => ({
      id,
      label,
      lines: String(label).split(/\n/),
    }));

  const normEdges = edges.map((e) => ({
    from: e.from,
    to: e.to,
    label: e.label,
    dashed: e.dashed,
  }));

  normEdges.sort((a, b) => {
    const k =
      a.from.localeCompare(b.from) ||
      a.to.localeCompare(b.to) ||
      String(a.label ?? '').localeCompare(String(b.label ?? ''));
    return k || Number(a.dashed) - Number(b.dashed);
  });

  return {
    direction,
    nodes,
    edges: normEdges,
  };
}
