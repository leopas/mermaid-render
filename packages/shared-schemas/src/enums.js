import { z } from 'zod';

/** Motor de layout (único valor suportado no MVP). */
export const engineSchema = z.literal('industrial-flowchart');

/** Estado de parse/render no studio. */
export const diagramStatusSchema = z.enum(['ready', 'dirty', 'rendering', 'error']);

/** Formato pedido a um job de export/render. */
export const renderFormatSchema = z.enum(['svg', 'png', 'both']);

/** Estado de um job de render no backend. */
export const renderStatusSchema = z.enum(['queued', 'running', 'ok', 'error']);

/** Política de quebra de texto (renderer / template). */
export const wrapPolicySchema = z.enum(['wrap', 'expand', 'truncate']);
