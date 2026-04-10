import sharp from 'sharp';
import { renderDiagram } from '@mermaid-studio/renderer-core';

/**
 * PNG a partir do mesmo SVG/layout que o renderer-core (pipeline único).
 * @param {{ source: string, template?: object, overrides?: object }} opts
 * @param {{ scale?: number }} [pngOpts]
 * @returns {Promise<Buffer>}
 */
export async function renderDiagramToPngBuffer(opts, pngOpts = {}) {
  const scale = pngOpts.scale ?? 2;
  const { svg, layout } = renderDiagram(opts);
  const w = Math.max(1, Math.round(layout.canvasW * scale));
  const h = Math.max(1, Math.round(layout.canvasH * scale));
  return sharp(Buffer.from(svg, 'utf8'))
    .resize(w, h, { fit: 'fill' })
    .png()
    .toBuffer();
}

/**
 * @param {{ source: string, template?: object, overrides?: object }} opts
 * @returns {{ svg: string, layout: object }}
 */
export function renderDiagramToSvgParts(opts) {
  return renderDiagram(opts);
}
