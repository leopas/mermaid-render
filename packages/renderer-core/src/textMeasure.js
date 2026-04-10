/**
 * Medição de texto: Canvas 2D quando disponível (browser / jsdom com canvas), senão heurística conservadora.
 */

/**
 * @param {string} text
 * @param {number} fontSize
 */
export function measureHeuristicWidth(text, fontSize) {
  let w = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0x20) w += fontSize * 0.28;
    else if (code < 128) w += fontSize * 0.56;
    else w += fontSize * 0.92;
  }
  return Math.ceil(w);
}

/**
 * @param {string} text
 * @param {{ fontSize: number, fontFamily: string }} opts
 * @returns {number}
 */
export function measureLineWidth(text, opts) {
  const { fontSize, fontFamily } = opts;
  if (typeof document !== 'undefined' && document.createElement) {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.font = `${fontSize}px ${fontFamily}`;
        const m = ctx.measureText(text);
        const w = m.width;
        if (!Number.isNaN(w) && (w > 0 || text === '')) {
          return Math.ceil(w);
        }
      }
    } catch {
      /* fallthrough */
    }
  }
  return measureHeuristicWidth(text, fontSize);
}
