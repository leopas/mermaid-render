/**
 * Caixa de rótulo de aresta: padding e raio próprios (parametrização explícita vs nó).
 */

import { measureLineWidth } from './textMeasure.js';
import { measureAndFitLabel } from './wrap.js';

/** @typedef {import('./wrap.js').WrapPolicy} WrapPolicy */

/**
 * @param {{
 *   text: string,
 *   fontFamily: string,
 *   bodySize: number,
 *   paddingX: number,
 *   paddingY: number,
 *   maxWidth: number,
 *   wrapPolicy?: WrapPolicy,
 *   lineHeightPx?: number,
 *   measureLine?: (s: string) => number,
 * }} p
 */
export function layoutEdgeLabel(p) {
  const lines = String(p.text).split(/\n/);
  const lineHeightPx =
    p.lineHeightPx ?? Math.ceil(p.bodySize * 1.22);

  const measureLine =
    p.measureLine ??
    ((s) => measureLineWidth(s, { fontSize: p.bodySize, fontFamily: p.fontFamily }));

  const fit = measureAndFitLabel({
    lines,
    fontFamily: p.fontFamily,
    titleSize: p.bodySize,
    bodySize: p.bodySize,
    paddingX: p.paddingX,
    paddingY: p.paddingY,
    maxWidth: p.maxWidth,
    wrapPolicy: p.wrapPolicy ?? 'wrap',
    lineHeightPx,
    measureLine,
  });
  return { ...fit, w: fit.width, h: fit.height };
}
