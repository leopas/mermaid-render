/**
 * Roteamento ortogonal e portas distribuídas para reduzir sobreposição visual de arestas.
 * @param {{ x: number, y: number, w: number, h: number }} n
 * @param {number} i índice 0..count-1
 * @param {number} count número de portas no lado
 */
function portAlongY(n, i, count) {
  if (count <= 1) return n.y + n.h / 2;
  const inset = Math.min(10, n.h * 0.12);
  const usable = Math.max(n.h - 2 * inset, 1);
  return n.y + inset + (usable * (i + 1)) / (count + 1);
}

/**
 * @param {{ x: number, y: number, w: number, h: number }} n
 * @param {number} i
 * @param {number} count
 */
function portAlongX(n, i, count) {
  if (count <= 1) return n.x + n.w / 2;
  const inset = Math.min(10, n.w * 0.12);
  const usable = Math.max(n.w - 2 * inset, 1);
  return n.x + inset + (usable * (i + 1)) / (count + 1);
}

/**
 * @param {{ x: number, y: number }} p0
 * @param {{ x: number, y: number }} p1
 * @param {number} midX
 * @returns {{ d: string, labelX: number, labelY: number }}
 */
function orthPathLR(p0, p1, midX) {
  const dy = Math.abs(p0.y - p1.y);
  if (dy < 0.5) {
    return {
      d: `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`,
      labelX: (p0.x + p1.x) / 2,
      labelY: p0.y,
    };
  }
  return {
    d: `M ${p0.x} ${p0.y} L ${midX} ${p0.y} L ${midX} ${p1.y} L ${p1.x} ${p1.y}`,
    labelX: midX,
    labelY: (p0.y + p1.y) / 2,
  };
}

/**
 * @param {{ x: number, y: number }} p0
 * @param {{ x: number, y: number }} p1
 * @param {number} midY
 * @returns {{ d: string, labelX: number, labelY: number }}
 */
function orthPathTB(p0, p1, midY) {
  const dx = Math.abs(p0.x - p1.x);
  if (dx < 0.5) {
    return {
      d: `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`,
      labelX: p0.x,
      labelY: (p0.y + p1.y) / 2,
    };
  }
  return {
    d: `M ${p0.x} ${p0.y} L ${p0.x} ${midY} L ${p1.x} ${midY} L ${p1.x} ${p1.y}`,
    labelX: (p0.x + p1.x) / 2,
    labelY: midY,
  };
}

/**
 * Calcula `d` do path e posição sugerida para rótulo de aresta.
 * @param {{
 *   nodes: { id: string, x: number, y: number, w: number, h: number }[],
 *   edges: { fromId: string, toId: string }[],
 *   direction: string,
 * }} layout
 * @returns {(null | { d: string, labelX: number, labelY: number })[]}
 */
export function computeEdgePathModels(layout) {
  const byId = new Map(layout.nodes.map((n) => [n.id, n]));
  const isLR = layout.direction === 'LR' || layout.direction === 'RL';
  const n = layout.edges.length;

  /** @type {Map<string, number[]>} */
  const outByFrom = new Map();
  /** @type {Map<string, number[]>} */
  const inByTo = new Map();
  for (let i = 0; i < n; i++) {
    const e = layout.edges[i];
    if (!outByFrom.has(e.fromId)) outByFrom.set(e.fromId, []);
    outByFrom.get(e.fromId).push(i);
    if (!inByTo.has(e.toId)) inByTo.set(e.toId, []);
    inByTo.get(e.toId).push(i);
  }

  for (const indices of outByFrom.values()) {
    indices.sort((ia, ib) => {
      const ea = layout.edges[ia];
      const eb = layout.edges[ib];
      const ta = byId.get(ea.toId);
      const tb = byId.get(eb.toId);
      if (!ta || !tb) return 0;
      if (isLR) return ta.y + ta.h / 2 - (tb.y + tb.h / 2);
      return ta.x + ta.w / 2 - (tb.x + tb.w / 2);
    });
  }

  for (const indices of inByTo.values()) {
    indices.sort((ia, ib) => {
      const ea = layout.edges[ia];
      const eb = layout.edges[ib];
      const fa = byId.get(ea.fromId);
      const fb = byId.get(eb.fromId);
      if (!fa || !fb) return 0;
      if (isLR) return fa.y + fa.h / 2 - (fb.y + fb.h / 2);
      return fa.x + fa.w / 2 - (fb.x + fb.w / 2);
    });
  }

  /** @type {Map<number, number>} */
  const outIndex = new Map();
  /** @type {Map<string, number>} */
  const outCount = new Map();
  for (const [fromId, indices] of outByFrom) {
    outCount.set(fromId, indices.length);
    indices.forEach((ei, k) => outIndex.set(ei, k));
  }

  /** @type {Map<number, number>} */
  const inIndex = new Map();
  /** @type {Map<string, number>} */
  const inCount = new Map();
  for (const [toId, indices] of inByTo) {
    inCount.set(toId, indices.length);
    indices.forEach((ei, k) => inIndex.set(ei, k));
  }

  /** @type {Map<number, number>} */
  const dupStagger = new Map();
  /** @type {Map<string, number[]>} */
  const pairGroups = new Map();
  for (let i = 0; i < n; i++) {
    const e = layout.edges[i];
    const k = `${e.fromId}\0${e.toId}`;
    if (!pairGroups.has(k)) pairGroups.set(k, []);
    pairGroups.get(k).push(i);
  }
  for (const indices of pairGroups.values()) {
    if (indices.length <= 1) continue;
    indices.forEach((ei, j) => {
      dupStagger.set(ei, (j - (indices.length - 1) / 2) * 14);
    });
  }

  /** @type {(null | { d: string, labelX: number, labelY: number })[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const e = layout.edges[i];
    const a = byId.get(e.fromId);
    const b = byId.get(e.toId);
    if (!a || !b) {
      out.push(null);
      continue;
    }

    const oc = outCount.get(e.fromId) ?? 1;
    const ic = inCount.get(e.toId) ?? 1;
    const oi = outIndex.get(i) ?? 0;
    const ii = inIndex.get(i) ?? 0;

    if (isLR) {
      const p0 = { x: a.x + a.w, y: portAlongY(a, oi, oc) };
      const p1 = { x: b.x, y: portAlongY(b, ii, ic) };
      let midX = (p0.x + p1.x) / 2 + (dupStagger.get(i) ?? 0);
      out.push(orthPathLR(p0, p1, midX));
    } else {
      const p0 = { x: portAlongX(a, oi, oc), y: a.y + a.h };
      const p1 = { x: portAlongX(b, ii, ic), y: b.y };
      let midY = (p0.y + p1.y) / 2 + (dupStagger.get(i) ?? 0);
      out.push(orthPathTB(p0, p1, midY));
    }
  }
  return out;
}
