import { z } from 'zod';
import { engineSchema, diagramStatusSchema } from './enums.js';
import { overridePatchSchema, templateDefinitionSchema } from './template-schema.js';

/** UI persistida no projeto (campos conhecidos; permite extensão futura). */
export const studioUiSchema = z
  .object({
    zoom: z.number(),
    fitMode: z.boolean(),
    showGrid: z.boolean(),
    exportSuffix: z.string(),
  })
  .passthrough();

/** Variação de template na sessão (IndexedDB). */
export const templateVariationSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  definition: templateDefinitionSchema,
});

/**
 * Diagrama no store / IndexedDB (campos de runtime + contrato).
 * `passthrough` preserva campos adicionais entre versões.
 */
export const studioDiagramSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    source: z.string(),
    engine: engineSchema.default('industrial-flowchart'),
    status: diagramStatusSchema,
    templateId: z.union([z.string(), z.null()]).optional(),
    overridePatch: overridePatchSchema.default({}),
    effectiveTheme: z.union([z.record(z.unknown()), z.null()]).optional(),
    errorMessage: z.string().optional(),
    templateVersion: z.number().optional(),
    astHash: z.string().optional(),
    lastRenderHash: z.string().optional(),
  })
  .passthrough();

/** Registo completo gravado no IndexedDB (após migração). */
export const persistedProjectRecordSchema = z.object({
  id: z.string().min(1),
  savedAt: z.string(),
  project: z.object({
    projectId: z.string().min(1),
    projectName: z.string(),
    selectedDiagramId: z.union([z.string().min(1), z.null()]),
    batchSelectedIds: z.array(z.string()),
    ui: studioUiSchema,
  }),
  diagrams: z.array(studioDiagramSchema),
  templates: z.array(templateVariationSchema),
  meta: z.object({
    savedAt: z.string(),
    schemaVersion: z.number().int().nonnegative(),
  }),
});

/**
 * Valida registo persistido antes de gravar.
 * @param {unknown} record
 */
export function assertValidPersistedProject(record) {
  return persistedProjectRecordSchema.parse(record);
}

/**
 * Valida registo ao carregar (após migração).
 * @param {unknown} record
 * @returns {z.infer<typeof persistedProjectRecordSchema>}
 */
export function parsePersistedProjectRecord(record) {
  return persistedProjectRecordSchema.parse(record);
}

/**
 * Valida um diagrama criado no import.
 * @param {unknown} diagram
 */
export function assertValidStudioDiagram(diagram) {
  return studioDiagramSchema.parse(diagram);
}
