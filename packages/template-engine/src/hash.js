import { sha256 } from 'js-sha256';

/**
 * @param {unknown} value
 */
export function stableStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => stableStringify(v)).join(',')}]`;
  }
  const obj = /** @type {Record<string, unknown>} */ (value);
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

/**
 * @param {Record<string, unknown>} effectiveTheme
 */
export function computeEffectiveHash(effectiveTheme) {
  return sha256(stableStringify(effectiveTheme));
}
