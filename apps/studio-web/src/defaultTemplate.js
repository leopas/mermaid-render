/** Template default do studio (CRP-005 regra 5). */
export const DEFAULT_STUDIO_TEMPLATE = {
  name: 'Studio Default',
  scope: 'flowchart',
  version: 1,
  canvas: { background: '#fafafa', padding: 28 },
  node: {
    fill: '#f4f4f5',
    border: '#27272a',
    borderWidth: 1,
    borderRadius: 6,
    paddingX: 12,
    paddingY: 10,
    maxWidth: 320,
  },
  font: {
    family: 'system-ui, Segoe UI, sans-serif',
    sizeTitle: 15,
    sizeBody: 13,
    colorTitle: '#18181b',
    colorBody: '#18181b',
    lineHeight: 1.28,
  },
  edge: {
    color: '#27272a',
    width: 2,
    labelColor: '#52525b',
    labelPaddingX: 8,
    labelPaddingY: 4,
    labelRadius: 6,
  },
  layout: { layerGap: 56, nodeGap: 40, wrapPolicy: 'wrap' },
};
