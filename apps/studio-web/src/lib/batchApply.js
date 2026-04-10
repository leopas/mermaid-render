import { isPatchNonEmpty } from './overridePatch.js';

/**
 * @param {object[]} diagrams
 * @param {'selected' | 'all'} targetMode
 * @param {string[]} batchSelectedIds
 * @returns {string[]} ids de diagramas candidatos (ready ou não; filtro ready na aplicação)
 */
export function resolveBatchTargetIds(diagrams, targetMode, batchSelectedIds) {
  if (targetMode === 'all') return diagrams.map((d) => d.id);
  const set = new Set(batchSelectedIds);
  return diagrams.filter((d) => set.has(d.id)).map((d) => d.id);
}

/**
 * Pré-visualização / impacto antes de aplicar template em lote.
 * @param {object[]} diagrams
 * @param {string[]} targetIds
 * @param {'keep' | 'clear'} overridePolicy
 */
export function describeBatchApplyImpact(diagrams, targetIds, overridePolicy) {
  const idSet = new Set(targetIds);
  const inScope = diagrams.filter((d) => idSet.has(d.id));
  const ready = inScope.filter((d) => d.status === 'ready');
  const skippedNotReady = inScope.length - ready.length;
  const withOverrides = ready.filter((d) => isPatchNonEmpty(d.overridePatch ?? {}));
  return {
    totalInScope: inScope.length,
    readyCount: ready.length,
    skippedNotReady,
    diagramsWithOverrides: withOverrides.length,
    needsClearConfirm: overridePolicy === 'clear' && withOverrides.length > 0,
  };
}
