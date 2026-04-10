import { z } from 'zod';
import { templateDefinitionSchema, overridePatchSchema } from './schema.js';
import { deepMerge } from './merge.js';
import { templateDefinitionToBaseTheme } from './normalize.js';
import { computeEffectiveHash } from './hash.js';
import { TemplateEngineError } from './errors.js';

/**
 * @param {unknown} raw
 */
export function validateTemplateDefinition(raw) {
  try {
    return templateDefinitionSchema.parse(raw);
  } catch (e) {
    if (e instanceof z.ZodError) {
      const msg = e.issues
        .map((issue) => `${issue.path.length ? issue.path.join('.') : 'root'}: ${issue.message}`)
        .join('; ');
      throw new TemplateEngineError(`Template inválido: ${msg}`, { cause: e });
    }
    throw e;
  }
}

/**
 * @param {unknown} raw
 */
export function parseOverridePatch(raw) {
  try {
    return overridePatchSchema.parse(raw ?? {});
  } catch (e) {
    if (e instanceof z.ZodError) {
      const msg = e.issues
        .map((issue) => `${issue.path.length ? issue.path.join('.') : 'root'}: ${issue.message}`)
        .join('; ');
      throw new TemplateEngineError(`Override inválido: ${msg}`, { cause: e });
    }
    throw e;
  }
}

/**
 * Clona o documento sem partilhar referências mutáveis.
 * @template T
 * @param {T} def
 * @returns {T}
 */
export function cloneTemplateDefinition(def) {
  return /** @type {T} */ (structuredClone(def));
}

/**
 * @param {unknown} template
 * @param {Record<string, unknown>} [overridePatch]
 */
export function mergeTemplateAndOverride(template, overridePatch = {}) {
  const base = cloneTemplateDefinition(validateTemplateDefinition(template));
  const patch = parseOverridePatch(overridePatch);
  const merged = deepMerge(
    /** @type {Record<string, unknown>} */ (base),
    /** @type {Record<string, unknown>} */ (patch),
  );
  return validateTemplateDefinition(merged);
}

/**
 * @param {{ template: unknown, overridePatch?: Record<string, unknown> }} p
 */
export function buildRenderSnapshot({ template, overridePatch = {} }) {
  const def = mergeTemplateAndOverride(template, overridePatch);
  const baseTheme = templateDefinitionToBaseTheme(def);
  const effectiveTheme = {
    baseTheme,
    name: def.name,
    scope: def.scope,
    templateVersion: def.version,
  };
  return {
    effectiveTheme,
    effectiveHash: computeEffectiveHash(
      /** @type {Record<string, unknown>} */ (effectiveTheme),
    ),
  };
}
