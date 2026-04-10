/**
 * SVG: rect, path, text, tspan.
 */

/** @param {string} s */
function escXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * @param {{
 *   nodes: { id: string, x: number, y: number, w: number, h: number, lines: string[], lineHeightPx?: number }[],
 *   edges: { fromId: string, toId: string, label: string | null, style: string, labelLayout?: { w: number, h: number, fittedLines: string[], lineHeightPx: number } }[],
 *   canvasW: number,
 *   canvasH: number,
 *   direction: string,
 *   metrics: { lineHeightPx: number, titleFontPx: number, bodyFontPx: number, fontFamily?: string, edgeLabelFontPx?: number }
 * }} layout
 * @param {Record<string, unknown>} theme
 */
export function renderSvg(layout, theme) {
  const stroke = Number(theme.edge?.strokeWidth) || 2;
  const bg = typeof theme.canvas?.background === 'string' ? theme.canvas.background : '#ffffff';
  const nodeFill = typeof theme.node?.fill === 'string' ? theme.node.fill : '#f4f4f5';
  const nodeStroke = typeof theme.node?.stroke === 'string' ? theme.node.stroke : '#27272a';
  const nodeBorderW = Number(theme.node?.borderWidth) || 1;
  const nodeRx = Number(theme.node?.borderRadius) || 4;
  const edgeStroke =
    typeof theme.edge?.color === 'string' ? theme.edge.color : nodeStroke;
  const textFill =
    typeof theme.font?.colorBody === 'string'
      ? theme.font.colorBody
      : typeof theme.font?.color === 'string'
        ? theme.font.color
        : '#18181b';
  const edgeLabelTextFill =
    typeof theme.edge?.labelColor === 'string' ? theme.edge.labelColor : textFill;
  const fontFamily =
    layout.metrics.fontFamily ||
    (typeof theme.font?.family === 'string' ? theme.font.family : 'system-ui, Segoe UI, sans-serif');
  const edgeLabelFill =
    typeof theme.edgeLabel?.fill === 'string' ? theme.edgeLabel.fill : '#ffffff';
  const edgeLabelStroke =
    typeof theme.edgeLabel?.stroke === 'string' ? theme.edgeLabel.stroke : '#a1a1aa';
  const edgeLabelRx = Number(theme.edgeLabel?.radius) || 8;

  const isLR = layout.direction === 'LR' || layout.direction === 'RL';

  /** @type {Map<string, { x: number, y: number, w: number, h: number, lines: string[], lineHeightPx?: number }>} */
  const byId = new Map(layout.nodes.map((n) => [n.id, n]));

  function anchorFrom(n) {
    if (isLR) {
      return { x: n.x + n.w, y: n.y + n.h / 2 };
    }
    return { x: n.x + n.w / 2, y: n.y + n.h };
  }

  function anchorTo(n) {
    if (isLR) {
      return { x: n.x, y: n.y + n.h / 2 };
    }
    return { x: n.x + n.w / 2, y: n.y };
  }

  const parts = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.canvasW}" height="${layout.canvasH}" viewBox="0 0 ${layout.canvasW} ${layout.canvasH}">`,
  );
  parts.push(`<rect x="0" y="0" width="${layout.canvasW}" height="${layout.canvasH}" fill="${escXml(bg)}"/>`);

  const defs = [];
  defs.push(
    `<marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="${escXml(edgeStroke)}"/></marker>`,
  );
  parts.push(`<defs>${defs.join('')}</defs>`);

  for (const e of layout.edges) {
    const a = byId.get(e.fromId);
    const b = byId.get(e.toId);
    if (!a || !b) continue;
    const p0 = anchorFrom(a);
    const p1 = anchorTo(b);
    const dash = e.style === 'dashed' ? ' stroke-dasharray="6 4"' : '';
    const marker = e.style === 'dashed' ? '' : ' marker-end="url(#arrowhead)"';
    parts.push(
      `<path d="M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}" fill="none" stroke="${escXml(edgeStroke)}" stroke-width="${stroke}"${dash}${marker}/>`,
    );

    if (e.label && e.labelLayout) {
      const mx = (p0.x + p1.x) / 2;
      const my = (p0.y + p1.y) / 2;
      const { w, h, fittedLines, lineHeightPx: elh } = e.labelLayout;
      const fs = Math.max(10, layout.metrics.edgeLabelFontPx ?? layout.metrics.bodyFontPx - 2);
      const bx = mx - w / 2;
      const by = my - h / 2;
      parts.push(
        `<rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="${edgeLabelRx}" ry="${edgeLabelRx}" fill="${escXml(edgeLabelFill)}" stroke="${escXml(edgeLabelStroke)}" stroke-width="1"/>`,
      );
      const blockH = fittedLines.length * elh;
      let ty = my - blockH / 2 + elh * 0.72;
      for (const ln of fittedLines) {
        parts.push(
          `<text x="${mx}" y="${ty}" text-anchor="middle" font-size="${fs}" fill="${escXml(edgeLabelTextFill)}" font-family="${escXml(fontFamily)}"><tspan>${escXml(ln)}</tspan></text>`,
        );
        ty += elh;
      }
    }
  }

  for (const n of layout.nodes) {
    parts.push(
      `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${nodeRx}" ry="${nodeRx}" fill="${escXml(nodeFill)}" stroke="${escXml(nodeStroke)}" stroke-width="${nodeBorderW}"/>`,
    );
    const lh = n.lineHeightPx ?? layout.metrics.lineHeightPx;
    const fs = layout.metrics.bodyFontPx;
    const totalH = n.lines.length * lh;
    let ty = n.y + n.h / 2 - totalH / 2 + lh * 0.72;
    for (const line of n.lines) {
      parts.push(
        `<text x="${n.x + n.w / 2}" y="${ty}" text-anchor="middle" font-size="${fs}" fill="${escXml(textFill)}" font-family="${escXml(fontFamily)}"><tspan>${escXml(line)}</tspan></text>`,
      );
      ty += lh;
    }
  }

  parts.push('</svg>');
  return parts.join('');
}
