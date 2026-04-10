/**
 * Nome de ficheiro estável a partir do .mmd (sem extensão de exportação).
 * @param {string} mmdName
 */
export function sanitizeExportStem(mmdName) {
  let s = String(mmdName || 'diagrama').replace(/\.mmd$/i, '');
  s = s.replace(/[/\\?%*:|"<>]/g, '_').replace(/\s+/g, ' ').trim() || 'diagrama';
  return s;
}

/**
 * Sufixo opcional (preset / lote); caracteres inseguros removidos.
 * @param {string} [suffix]
 */
export function normalizeExportSuffix(suffix) {
  if (!suffix || typeof suffix !== 'string') return '';
  return suffix.replace(/[/\\?%*:|"<>]/g, '_').trim().slice(0, 64);
}

/**
 * Gera stem único no lote: `base`, `base--suffix`, ou `base--suffix-2`, …
 * @param {string} stem
 * @param {string} suffix
 * @param {Set<string>} usedStems
 */
export function allocateExportStem(stem, suffix, usedStems) {
  const suf = normalizeExportSuffix(suffix);
  let candidate = suf ? `${stem}--${suf}` : stem;
  if (!usedStems.has(candidate)) {
    usedStems.add(candidate);
    return candidate;
  }
  let i = 2;
  while (usedStems.has(`${candidate}-${i}`)) i += 1;
  const final = `${candidate}-${i}`;
  usedStems.add(final);
  return final;
}
