import { TEMPLATE_CATALOG } from '../templates/presets.js';

/**
 * @param {{ templateVariations: { id: string, definition: object }[] }} state
 * @param {string} templateId
 */
export function resolveTemplateDefFromState(state, templateId) {
  const v = state.templateVariations.find((x) => x.id === templateId);
  if (v) return v.definition;
  const t = TEMPLATE_CATALOG.find((x) => x.id === templateId) ?? TEMPLATE_CATALOG[0];
  return t.definition;
}

/**
 * @param {{ templateVariations: { id: string, name: string }[] }} state
 * @param {string} templateId
 */
export function resolveTemplateLabelFromState(state, templateId) {
  const v = state.templateVariations.find((x) => x.id === templateId);
  if (v) return v.name;
  const t = TEMPLATE_CATALOG.find((x) => x.id === templateId);
  return t?.name ?? templateId;
}
