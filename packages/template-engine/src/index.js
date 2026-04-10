export { TemplateEngineError } from './errors.js';
export { deepMerge } from './merge.js';
export {
  validateTemplateDefinition,
  parseOverridePatch,
  cloneTemplateDefinition,
  mergeTemplateAndOverride,
  buildRenderSnapshot,
} from './snapshot.js';
export { templateDefinitionToBaseTheme } from './normalize.js';
export { stableStringify, computeEffectiveHash } from './hash.js';
export {
  templateDefinitionSchema,
  overridePatchSchema,
  canvasBlockSchema,
  nodeBlockSchema,
  fontBlockSchema,
  edgeBlockSchema,
  layoutBlockSchema,
} from './schema.js';
