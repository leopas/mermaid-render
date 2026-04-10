/**
 * Reflow, truncate e expansão de caixa para labels de nó.
 */

import { measureLineWidth } from './textMeasure.js';

/** @typedef {'wrap' | 'expand' | 'truncate'} WrapPolicy */

/**
 * @param {{
 *   lines: string[],
 *   fontFamily: string,
 *   titleSize: number,
 *   bodySize: number,
 *   paddingX: number,
 *   paddingY: number,
 *   maxWidth: number,
 *   wrapPolicy: WrapPolicy,
 *   lineHeightPx?: number,
 *   measureLine?: (s: string) => number,
 * }} p
 */
export function measureAndFitLabel(p) {
  const {
    lines,
    fontFamily,
    titleSize: _titleSize,
    bodySize,
    paddingX,
    paddingY,
    maxWidth,
    wrapPolicy,
    lineHeightPx: lhIn,
  } = p;
  void _titleSize;

  const lineHeightPx = lhIn ?? Math.ceil(bodySize * 1.28);
  const measureLine =
    p.measureLine ??
    ((s) => measureLineWidth(s, { fontSize: bodySize, fontFamily }));

  const innerMax = Math.max(16, maxWidth);

  /** @type {string[]} */
  const fittedLines = [];
  let usedExpand = false;

  for (const raw of lines.length ? lines : ['']) {
    const line = raw;

    if (wrapPolicy === 'expand') {
      fittedLines.push(line);
      usedExpand = true;
      continue;
    }

    if (wrapPolicy === 'truncate') {
      const ell = '…';
      if (measureLine(line) <= innerMax) {
        fittedLines.push(line);
      } else {
        let lo = 0;
        let hi = line.length;
        while (lo < hi) {
          const mid = Math.floor((lo + hi + 1) / 2);
          const candidate = line.slice(0, mid) + ell;
          if (measureLine(candidate) <= innerMax) lo = mid;
          else hi = mid - 1;
        }
        fittedLines.push(lo > 0 ? line.slice(0, lo) + ell : ell);
      }
      continue;
    }

    // wrap (default produto)
    if (measureLine(line) <= innerMax) {
      fittedLines.push(line);
      continue;
    }

    const words = line.split(/(\s+)/).filter((x) => x.length > 0);
    let current = '';

    for (const token of words) {
      if (/^\s+$/.test(token)) {
        current += token;
        continue;
      }

      const wordW = measureLine(token);
      if (wordW > innerMax) {
        if (current.trim()) {
          fittedLines.push(current.trimEnd());
          current = '';
        }
        fittedLines.push(token);
        usedExpand = true;
        continue;
      }

      const trial = (current + token).trimStart();
      if (measureLine(trial) <= innerMax) {
        current += token;
      } else {
        if (current.trim()) fittedLines.push(current.trimEnd());
        current = token;
      }
    }

    if (current.trim()) fittedLines.push(current.trimEnd());
  }

  let contentW = 0;
  for (const ln of fittedLines) {
    contentW = Math.max(contentW, measureLine(ln));
  }

  const width = Math.ceil(contentW + 2 * paddingX);
  const height = Math.ceil(fittedLines.length * lineHeightPx + 2 * paddingY);

  /** @type {'wrap' | 'expand' | 'truncate'} */
  let overflowPolicyApplied = 'wrap';
  if (wrapPolicy === 'expand') overflowPolicyApplied = 'expand';
  else if (wrapPolicy === 'truncate') overflowPolicyApplied = 'truncate';
  else if (usedExpand) overflowPolicyApplied = 'expand';

  return {
    fittedLines,
    width,
    height,
    overflowPolicyApplied,
    lineHeightPx,
  };
}
