import { TEMPLATE_CATALOG } from './presets.js';

/**
 * @param {{ id: string, name: string, definition: object }[] | undefined} variations
 */
export function mergeProjectTemplates(variations) {
  return [...TEMPLATE_CATALOG, ...(variations ?? [])];
}
