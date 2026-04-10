/**
 * Remove conteúdo sensível (ex.: fonte Mermaid completa) antes de auditoria / telemetria.
 * @param {unknown} value
 * @param {number} [depth]
 * @returns {unknown}
 */
export function sanitizeForAudit(value, depth = 0) {
  if (depth > 8) return '[max-depth]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.length > 200) return `${value.slice(0, 80)}…[len=${value.length}]`;
    return value;
  }
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((x) => sanitizeForAudit(x, depth + 1));
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === 'source' && typeof v === 'string') {
      out.sourceLength = v.length;
      continue;
    }
    if (k === 'effectiveTheme' || k === 'definition' || k === 'payload') {
      out[`${k}Keys`] =
        v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(/** @type {object} */ (v)).slice(0, 24) : [];
      continue;
    }
    out[k] = sanitizeForAudit(v, depth + 1);
  }
  return out;
}
