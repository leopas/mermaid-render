/**
 * Único ponto de escrita para consola no studio (CRP-014).
 * Em produção: apenas warn/error; debug/info ficam no buffer de auditoria.
 */

/** @param {unknown} x */
function asJsonLine(x) {
  try {
    return JSON.stringify(x);
  } catch {
    return String(x);
  }
}

/**
 * @param {'debug' | 'info' | 'warn' | 'error'} level
 * @param {string} msg
 * @param {Record<string, unknown>} [context]
 */
export function studioLog(level, msg, context = {}) {
  const line = asJsonLine({ level, msg, ts: new Date().toISOString(), ...context });
  const isDev = typeof import.meta !== 'undefined' && import.meta.env?.DEV === true;
  if (!isDev && (level === 'debug' || level === 'info')) {
    return;
  }
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else if (level === 'info') console.info(line);
  else console.debug(line);
}

export const studioLogger = {
  debug: (msg, ctx) => studioLog('debug', msg, ctx),
  info: (msg, ctx) => studioLog('info', msg, ctx),
  warn: (msg, ctx) => studioLog('warn', msg, ctx),
  error: (msg, ctx) => studioLog('error', msg, ctx),
};
