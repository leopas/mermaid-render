/**
 * Utilitários para patches de override (template-engine), sem mutar o estado.
 * @param {Record<string, unknown>} patch
 */
export function clonePatch(patch) {
  if (!patch || typeof patch !== 'object') return {};
  return /** @type {Record<string, unknown>} */ (structuredClone(patch));
}

/**
 * @param {Record<string, unknown>} patch
 */
export function isPatchNonEmpty(patch) {
  if (!patch || typeof patch !== 'object') return false;
  for (const k of Object.keys(patch)) {
    const v = patch[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0) return true;
  }
  return false;
}

/**
 * @param {Record<string, unknown>} patch
 * @param {string} section
 * @param {string} key
 */
export function isPathOverridden(patch, section, key) {
  const block = patch[section];
  return block != null && typeof block === 'object' && !Array.isArray(block) && key in block;
}

/**
 * @param {Record<string, unknown>} patch
 * @param {string} section
 * @param {string} key
 * @param {unknown} value
 */
export function setPathInPatch(patch, section, key, value) {
  const next = clonePatch(patch);
  const prev = next[section];
  const block =
    prev && typeof prev === 'object' && !Array.isArray(prev)
      ? /** @type {Record<string, unknown>} */ ({ ...prev })
      : {};
  block[key] = value;
  next[section] = block;
  return next;
}

/**
 * @param {Record<string, unknown>} patch
 * @param {string} section
 * @param {string} key
 */
export function deletePathFromPatch(patch, section, key) {
  const next = clonePatch(patch);
  const block = next[section];
  if (!block || typeof block !== 'object' || Array.isArray(block) || !(key in block)) return patch;
  const b = /** @type {Record<string, unknown>} */ ({ ...block });
  delete b[key];
  if (Object.keys(b).length === 0) delete next[section];
  else next[section] = b;
  return next;
}

/**
 * @param {Record<string, unknown>} patch
 */
export function clearPatch(patch) {
  if (!isPatchNonEmpty(patch)) return patch;
  return {};
}
