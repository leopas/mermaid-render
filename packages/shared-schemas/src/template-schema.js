import { z } from 'zod';
import { wrapPolicySchema } from './enums.js';

export const canvasBlockSchema = z
  .object({
    background: z.string().optional(),
    padding: z.number().finite().nonnegative().optional(),
  })
  .strict();

export const nodeBlockSchema = z
  .object({
    fill: z.string().optional(),
    border: z.string().optional(),
    borderWidth: z.number().finite().nonnegative().optional(),
    borderRadius: z.number().finite().nonnegative().optional(),
    paddingX: z.number().finite().nonnegative().optional(),
    paddingY: z.number().finite().nonnegative().optional(),
    maxWidth: z.number().finite().positive().optional(),
    wrapPolicy: wrapPolicySchema.optional(),
  })
  .strict();

export const fontBlockSchema = z
  .object({
    family: z.string().min(1).optional(),
    sizeTitle: z.number().finite().positive().optional(),
    sizeBody: z.number().finite().positive().optional(),
    colorTitle: z.string().optional(),
    colorBody: z.string().optional(),
    lineHeight: z.number().finite().positive().optional(),
  })
  .strict();

export const edgeBlockSchema = z
  .object({
    color: z.string().optional(),
    width: z.number().finite().positive().optional(),
    labelColor: z.string().optional(),
    labelPaddingX: z.number().finite().nonnegative().optional(),
    labelPaddingY: z.number().finite().nonnegative().optional(),
    labelRadius: z.number().finite().nonnegative().optional(),
  })
  .strict();

export const layoutBlockSchema = z
  .object({
    layerGap: z.number().finite().nonnegative().optional(),
    nodeGap: z.number().finite().nonnegative().optional(),
    wrapPolicy: wrapPolicySchema.optional(),
  })
  .strict();

/** Documento de template (MVP flowchart) — fonte única para studio + API. */
export const templateDefinitionSchema = z
  .object({
    name: z.string().min(1, 'name é obrigatório'),
    scope: z.literal('flowchart'),
    version: z.number().int().positive().default(1),
    canvas: canvasBlockSchema.optional(),
    node: nodeBlockSchema.optional(),
    font: fontBlockSchema.optional(),
    edge: edgeBlockSchema.optional(),
    layout: layoutBlockSchema.optional(),
  })
  .strict();

/** Patch parcial sobre o documento de template. */
export const overridePatchSchema = z
  .object({
    name: z.string().min(1).optional(),
    scope: z.literal('flowchart').optional(),
    version: z.number().int().positive().optional(),
    canvas: canvasBlockSchema.partial().optional(),
    node: nodeBlockSchema.partial().optional(),
    font: fontBlockSchema.partial().optional(),
    edge: edgeBlockSchema.partial().optional(),
    layout: layoutBlockSchema.partial().optional(),
  })
  .strict();
