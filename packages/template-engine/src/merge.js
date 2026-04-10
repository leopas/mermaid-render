/**
 * Merge profundo e previsível (objetos planos aninhados; arrays substituídos).
 * @param {Record<string, unknown>} base
 * @param {Record<string, unknown>} patch
 */
export function deepMerge(base, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return base;
  const out = { ...base };
  for (const k of Object.keys(patch)) {
    const pv = patch[k];
    const bv = base[k];
    if (pv && typeof pv === 'object' && !Array.isArray(pv) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      out[k] = deepMerge(/** @type {Record<string, unknown>} */ (bv), /** @type {Record<string, unknown>} */ (pv));
    } else if (pv !== undefined) {
      out[k] = pv;
    }
  }
  return out;
}
