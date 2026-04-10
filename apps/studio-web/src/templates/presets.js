import { DEFAULT_STUDIO_TEMPLATE } from '../defaultTemplate.js';

/** Template “Dark Navy” (CRP-004 schema mínimo). */
export const DARK_NAVY_TEMPLATE = {
  name: 'Dark Navy',
  scope: 'flowchart',
  version: 1,
  canvas: { background: '#0d1b2a', padding: 40 },
  node: {
    fill: '#1e3a5f',
    border: '#4aa8e0',
    borderWidth: 1,
    borderRadius: 8,
    paddingX: 16,
    paddingY: 12,
    maxWidth: 320,
  },
  font: {
    family: 'Inter, system-ui, sans-serif',
    sizeTitle: 13,
    sizeBody: 11,
    colorTitle: '#e8f0fe',
    colorBody: '#a8c4e0',
    lineHeight: 1.45,
  },
  edge: {
    color: '#4aa8e0',
    width: 1.5,
    labelColor: '#a8c4e0',
    labelPaddingX: 12,
    labelPaddingY: 6,
    labelRadius: 8,
  },
  layout: { layerGap: 70, nodeGap: 60, wrapPolicy: 'wrap' },
};

/** Catálogo para o studio (MVP). */
export const TEMPLATE_CATALOG = [
  { id: 'default', name: 'Studio Default', definition: DEFAULT_STUDIO_TEMPLATE },
  { id: 'dark-navy', name: 'Dark Navy', definition: DARK_NAVY_TEMPLATE },
];
