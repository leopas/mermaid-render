/**
 * Converte documento validado (CRP-004) para `baseTheme` consumido por `resolveTheme` do renderer-core.
 * @param {import('zod').infer<typeof import('./schema.js').templateDefinitionSchema>} doc
 */
export function templateDefinitionToBaseTheme(doc) {
  const c = doc.canvas ?? {};
  const n = doc.node ?? {};
  const f = doc.font ?? {};
  const e = doc.edge ?? {};
  const l = doc.layout ?? {};

  /** @type {Record<string, unknown>} */
  const baseTheme = {};

  const canvas = {};
  if (c.background !== undefined) canvas.background = c.background;
  if (c.padding !== undefined) canvas.padding = c.padding;
  if (Object.keys(canvas).length) baseTheme.canvas = canvas;

  const node = {};
  if (n.fill !== undefined) node.fill = n.fill;
  if (n.border !== undefined) node.stroke = n.border;
  if (n.borderWidth !== undefined) node.borderWidth = n.borderWidth;
  if (n.borderRadius !== undefined) node.borderRadius = n.borderRadius;
  if (n.paddingX !== undefined) node.paddingX = n.paddingX;
  if (n.paddingY !== undefined) node.paddingY = n.paddingY;
  if (n.maxWidth !== undefined) node.maxWidth = n.maxWidth;
  const nodeWrap = n.wrapPolicy ?? l.wrapPolicy;
  if (nodeWrap !== undefined) node.wrapPolicy = nodeWrap;
  if (Object.keys(node).length) baseTheme.node = node;

  const font = {};
  if (f.family !== undefined) font.family = f.family;
  if (f.sizeTitle !== undefined) font.titlePx = f.sizeTitle;
  if (f.sizeBody !== undefined) font.bodyPx = f.sizeBody;
  if (f.colorTitle !== undefined) font.colorTitle = f.colorTitle;
  if (f.colorBody !== undefined) {
    font.colorBody = f.colorBody;
    font.color = f.colorBody;
  }
  if (f.lineHeight !== undefined) font.lineHeightRatio = f.lineHeight;
  if (Object.keys(font).length) baseTheme.font = font;

  const edge = {};
  if (e.color !== undefined) edge.color = e.color;
  if (e.width !== undefined) edge.strokeWidth = e.width;
  if (e.labelColor !== undefined) edge.labelColor = e.labelColor;
  if (Object.keys(edge).length) baseTheme.edge = edge;

  const edgeLabel = {};
  if (e.labelPaddingX !== undefined) edgeLabel.paddingX = e.labelPaddingX;
  if (e.labelPaddingY !== undefined) edgeLabel.paddingY = e.labelPaddingY;
  if (e.labelRadius !== undefined) edgeLabel.radius = e.labelRadius;
  if (Object.keys(edgeLabel).length) baseTheme.edgeLabel = edgeLabel;

  const layout = {};
  if (l.layerGap !== undefined) layout.rankSep = l.layerGap;
  if (l.nodeGap !== undefined) layout.nodeSep = l.nodeGap;
  if (l.wrapPolicy !== undefined) layout.wrapPolicy = l.wrapPolicy;
  if (Object.keys(layout).length) baseTheme.layout = layout;

  return baseTheme;
}
