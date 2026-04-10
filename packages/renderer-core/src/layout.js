/**
 * Layout determinístico: camadas por predecessores, gaps do template, padding do canvas.
 */

import { measureHeuristicWidth } from './textMeasure.js';
import { measureAndFitLabel } from './wrap.js';
import { layoutEdgeLabel } from './edgeLabelLayout.js';

/**
 * @param {Record<string, unknown>} base
 * @param {Record<string, unknown>} patch
 */
function deepMerge(base, patch) {
  if (!patch || typeof patch !== 'object') return base;
  const out = { ...base };
  for (const k of Object.keys(patch)) {
    const pv = patch[k];
    const bv = base[k];
    if (pv && typeof pv === 'object' && !Array.isArray(pv) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      out[k] = deepMerge(/** @type {Record<string, unknown>} */ (bv), /** @type {Record<string, unknown>} */ (pv));
    } else if (pv !== undefined) {
      out[k] = pv;
    }
  }
  return out;
}

/**
 * @param {Record<string, unknown>} [template]
 * @param {Record<string, unknown>} [overrides]
 */
export function resolveTheme(template, overrides) {
  const defaults = {
    canvas: { padding: 24 },
    node: {
      paddingX: 12,
      paddingY: 10,
      minWidth: 48,
      minHeight: 36,
      maxWidth: 320,
      wrapPolicy: 'wrap',
    },
    edgeLabel: {
      paddingX: 8,
      paddingY: 4,
      radius: 8,
      maxWidth: 200,
      fontPx: 12,
      wrapPolicy: 'wrap',
      fill: '#ffffff',
      stroke: '#a1a1aa',
    },
    font: { bodyPx: 14, titlePx: 16, lineHeightRatio: 1.28, family: 'system-ui, Segoe UI, sans-serif' },
    edge: { strokeWidth: 2 },
    layout: { rankSep: 56, nodeSep: 40 },
  };
  const t = template?.baseTheme && typeof template.baseTheme === 'object'
    ? deepMerge(defaults, /** @type {Record<string, unknown>} */ (template.baseTheme))
    : defaults;
  const o = overrides?.baseTheme && typeof overrides.baseTheme === 'object'
    ? /** @type {Record<string, unknown>} */ (overrides.baseTheme)
    : {};
  return deepMerge(t, o);
}

/**
 * Heurística legada (sem Canvas); alinhada a {@link measureHeuristicWidth}.
 * @param {string} line
 * @param {number} fontPx
 */
export function estimateLineWidth(line, fontPx) {
  return measureHeuristicWidth(line, fontPx);
}

/**
 * @param {{ direction: string, nodes: { id: string, label: string, lines: string[] }[], edges: { from: string, to: string, label: string | null, dashed: boolean }[] }} ast
 * @param {ReturnType<resolveTheme>} theme
 */
export function buildLayout(ast, theme) {
  const pad = Number(theme.canvas?.padding) || 24;
  const px = Number(theme.node?.paddingX) || 12;
  const py = Number(theme.node?.paddingY) || 10;
  const minW = Number(theme.node?.minWidth) || 48;
  const minH = Number(theme.node?.minHeight) || 36;
  const bodyPx = Number(theme.font?.bodyPx) || 14;
  const lineHeightRatio = Number(theme.font?.lineHeightRatio) || 1.28;
  const lineHeightPx = Math.ceil(bodyPx * lineHeightRatio);
  const rankSep = Number(theme.layout?.rankSep) || 56;
  const nodeSep = Number(theme.layout?.nodeSep) || 40;
  const fontFamily = String(theme.font?.family ?? 'system-ui, Segoe UI, sans-serif');
  const nodeMaxW = Number(theme.node?.maxWidth);
  const maxNodeInner = Number.isFinite(nodeMaxW) ? nodeMaxW : 320;
  const nw = theme.node?.wrapPolicy ?? theme.layout?.wrapPolicy;
  /** @type {'wrap' | 'expand' | 'truncate'} */
  const nodeWrap =
    nw === 'expand' || nw === 'truncate' || nw === 'wrap' ? nw : 'wrap';

  const el = theme.edgeLabel && typeof theme.edgeLabel === 'object' ? theme.edgeLabel : {};
  const edgeLabelFont = Number(el.fontPx);
  const edgeBodyPx = Number.isFinite(edgeLabelFont) ? edgeLabelFont : Math.max(10, bodyPx - 2);
  const edgePadX = Number(el.paddingX) || 8;
  const edgePadY = Number(el.paddingY) || 4;
  const edgeMaxW = Number(el.maxWidth);
  const edgeMaxInner = Number.isFinite(edgeMaxW) ? edgeMaxW : 200;
  /** @type {'wrap' | 'expand' | 'truncate'} */
  const edgeWrap = /** @type {'wrap' | 'expand' | 'truncate'} */ (
    el.wrapPolicy === 'expand' || el.wrapPolicy === 'truncate' || el.wrapPolicy === 'wrap'
      ? el.wrapPolicy
      : 'wrap'
  );

  /** @type {Map<string, { id: string, x: number, y: number, w: number, h: number, lines: string[], lineHeightPx: number, overflowPolicy: string }>} */
  const layoutNodes = new Map();

  for (const n of ast.nodes) {
    const lines = n.lines.length ? n.lines : [''];
    const fit = measureAndFitLabel({
      lines,
      fontFamily,
      titleSize: Number(theme.font?.titlePx) || 16,
      bodySize: bodyPx,
      paddingX: px,
      paddingY: py,
      maxWidth: maxNodeInner,
      wrapPolicy: nodeWrap,
      lineHeightPx,
    });
    const w = Math.max(minW, fit.width);
    const h = Math.max(minH, fit.height);
    layoutNodes.set(n.id, {
      id: n.id,
      x: 0,
      y: 0,
      w,
      h,
      lines: fit.fittedLines,
      lineHeightPx: fit.lineHeightPx,
      overflowPolicy: fit.overflowPolicyApplied,
    });
  }

  const ids = [...layoutNodes.keys()].sort((a, b) => a.localeCompare(b));
  /** @type {Map<string, Set<string>>} */
  const adj = new Map();
  /** @type {Map<string, number>} */
  const indeg = new Map();

  for (const id of ids) {
    adj.set(id, new Set());
    indeg.set(id, 0);
  }

  for (const e of ast.edges) {
    if (e.dashed) {
      const a = e.from;
      const b = e.to;
      const [from, to] = a.localeCompare(b) <= 0 ? [a, b] : [b, a];
      if (!adj.get(from)?.has(to)) {
        adj.get(from)?.add(to);
        indeg.set(to, (indeg.get(to) ?? 0) + 1);
      }
    } else {
      const from = e.from;
      const to = e.to;
      if (!adj.get(from)?.has(to)) {
        adj.get(from)?.add(to);
        indeg.set(to, (indeg.get(to) ?? 0) + 1);
      }
    }
  }

  /** @type {Map<string, number>} */
  const layerOf = new Map();
  const remaining = new Set(ids);
  let layerIndex = 0;

  while (remaining.size > 0) {
    const layer = [...remaining]
      .filter((id) => (indeg.get(id) ?? 0) === 0)
      .sort((a, b) => a.localeCompare(b));

    if (layer.length === 0) {
      const forced = [...remaining].sort((a, b) => a.localeCompare(b));
      for (const id of forced) {
        layerOf.set(id, layerIndex);
        remaining.delete(id);
        layerIndex += 1;
      }
      break;
    }

    for (const id of layer) {
      layerOf.set(id, layerIndex);
      remaining.delete(id);
      for (const to of adj.get(id) ?? []) {
        indeg.set(to, (indeg.get(to) ?? 1) - 1);
      }
    }
    layerIndex += 1;
  }

  /** @type {Map<number, string[]>} */
  const byLayer = new Map();
  for (const id of ids) {
    const L = layerOf.get(id) ?? 0;
    if (!byLayer.has(L)) byLayer.set(L, []);
    byLayer.get(L)?.push(id);
  }
  for (const L of byLayer.keys()) {
    byLayer.get(L)?.sort((a, b) => a.localeCompare(b));
  }

  const layers = [...byLayer.keys()].sort((a, b) => a - b);
  /** @type {number[]} */
  const layerMaxMain = layers.map((L) => {
    const row = byLayer.get(L) ?? [];
    if (row.length === 0) return 0;
    const isLR = ast.direction === 'LR' || ast.direction === 'RL';
    return Math.max(
      ...row.map((id) => (isLR ? layoutNodes.get(id)?.w ?? 0 : layoutNodes.get(id)?.h ?? 0)),
    );
  });

  const isLR = ast.direction === 'LR' || ast.direction === 'RL';

  let cursorMain = pad;
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    const row = byLayer.get(L) ?? [];
    let cross = pad;

    for (const id of row) {
      const n = layoutNodes.get(id);
      if (!n) continue;
      if (isLR) {
        n.x = cursorMain;
        n.y = cross;
        cross += n.h + nodeSep;
      } else {
        n.x = cross;
        n.y = cursorMain;
        cross += n.w + nodeSep;
      }
    }

    const thick = layerMaxMain[li] ?? 0;
    cursorMain += thick + rankSep;
  }

  let canvasW = 0;
  let canvasH = 0;
  for (const n of layoutNodes.values()) {
    canvasW = Math.max(canvasW, n.x + n.w + pad);
    canvasH = Math.max(canvasH, n.y + n.h + pad);
  }

  if (ast.direction === 'RL' || ast.direction === 'BT') {
    const flipX = ast.direction === 'RL';
    const flipY = ast.direction === 'BT';
    if (flipX) {
      for (const n of layoutNodes.values()) {
        n.x = canvasW - n.x - n.w;
      }
    }
    if (flipY) {
      for (const n of layoutNodes.values()) {
        n.y = canvasH - n.y - n.h;
      }
    }
  }

  canvasW = 0;
  canvasH = 0;
  for (const n of layoutNodes.values()) {
    canvasW = Math.max(canvasW, n.x + n.w + pad);
    canvasH = Math.max(canvasH, n.y + n.h + pad);
  }

  const nodes = ids.map((id) => {
    const n = layoutNodes.get(id);
    return {
      id: n.id,
      x: n.x,
      y: n.y,
      w: n.w,
      h: n.h,
      lines: n.lines,
      lineHeightPx: n.lineHeightPx,
      overflowPolicy: n.overflowPolicy,
    };
  });

  const edges = ast.edges.map((e) => {
    const base = {
      fromId: e.from,
      toId: e.to,
      label: e.label,
      style: e.dashed ? 'dashed' : 'solid',
    };
    if (e.label) {
      const edgeFit = layoutEdgeLabel({
        text: e.label,
        fontFamily,
        bodySize: edgeBodyPx,
        paddingX: edgePadX,
        paddingY: edgePadY,
        maxWidth: edgeMaxInner,
        wrapPolicy: edgeWrap,
      });
      return {
        ...base,
        labelLayout: {
          w: edgeFit.width,
          h: edgeFit.height,
          fittedLines: edgeFit.fittedLines,
          lineHeightPx: edgeFit.lineHeightPx,
          overflowPolicyApplied: edgeFit.overflowPolicyApplied,
        },
      };
    }
    return base;
  });

  return {
    nodes,
    edges,
    canvasW,
    canvasH,
    direction: ast.direction,
    metrics: {
      lineHeightPx,
      titleFontPx: Number(theme.font?.titlePx) || 16,
      bodyFontPx: bodyPx,
      fontFamily,
      edgeLabelFontPx: edgeBodyPx,
    },
  };
}
