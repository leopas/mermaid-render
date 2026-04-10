import { zodToJsonSchema } from 'zod-to-json-schema';
import { templateDefinitionSchema, overridePatchSchema } from './template-schema.js';

export {
  engineSchema,
  diagramStatusSchema,
  renderFormatSchema,
  renderStatusSchema,
  wrapPolicySchema,
} from './enums.js';

export {
  canvasBlockSchema,
  nodeBlockSchema,
  fontBlockSchema,
  edgeBlockSchema,
  layoutBlockSchema,
  templateDefinitionSchema,
  overridePatchSchema,
} from './template-schema.js';

export {
  studioUiSchema,
  templateVariationSchema,
  studioDiagramSchema,
  persistedProjectRecordSchema,
  assertValidPersistedProject,
  parsePersistedProjectRecord,
  assertValidStudioDiagram,
} from './studio-persist.js';

export { zodToJsonSchema };

/** JSON Schema (objecto) alinhado com o export em `generated/*.json`. */
export function templateDefinitionToJsonSchema() {
  return zodToJsonSchema(templateDefinitionSchema, {
    name: 'TemplateDefinition',
    $refStrategy: 'none',
  });
}

export function overridePatchToJsonSchema() {
  return zodToJsonSchema(overridePatchSchema, {
    name: 'OverridePatch',
    $refStrategy: 'none',
  });
}
