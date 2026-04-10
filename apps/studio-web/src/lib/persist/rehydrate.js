import { buildRenderSnapshot } from '@mermaid-studio/template-engine';
import { resolveTemplateDefFromState } from '../../store/templateResolve.js';

/**
 * Recalcula `effectiveTheme` a partir de template + patch após carregar do IDB.
 * @param {object[]} diagrams
 * @param {{ id: string, name: string, definition: object }[]} templateVariations
 */
export function rehydrateDiagramThemes(diagrams, templateVariations) {
  const state = { templateVariations };
  return diagrams.map((d) => {
    if (d.status !== 'ready') return d;
    const tid = typeof d.templateId === 'string' ? d.templateId : 'default';
    const patch = d.overridePatch && typeof d.overridePatch === 'object' ? d.overridePatch : {};
    try {
      const tplDef = resolveTemplateDefFromState(state, tid);
      const snap = buildRenderSnapshot({
        template: tplDef,
        overridePatch: patch,
      });
      return {
        ...d,
        effectiveTheme: structuredClone(snap.effectiveTheme),
        templateVersion: snap.effectiveTheme.templateVersion,
      };
    } catch {
      return d;
    }
  });
}
