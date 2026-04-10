import { idbGetKv, idbPutKv } from '../persist/idbWrite.js';
import { sanitizeForAudit } from './sanitize.js';
import { studioLogger } from './logger.js';
import { sendTelemetryOptional } from './telemetry.js';

const KV_KEY = 'studioAuditEventLog';
const MAX_EVENTS = 300;

/** @type {{ type: string, ts: string, traceId?: string, projectId?: string, details: Record<string, unknown> }[]} */
let ring = [];

let persistTimer = /** @type {ReturnType<typeof setTimeout> | null} */ (null);

export function newTraceId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}

/**
 * @returns {typeof ring}
 */
export function getRecentAuditEvents() {
  return ring.slice();
}

/** Uso exclusivo em testes (Vitest). */
export function clearAuditLogForTests() {
  ring.length = 0;
}

/**
 * Carrega últimos eventos do IndexedDB (kv).
 */
export async function hydrateAuditLogFromStorage() {
  if (typeof indexedDB === 'undefined') return;
  try {
    const row = await idbGetKv(KV_KEY);
    if (!row || typeof row.value !== 'string') return;
    const parsed = JSON.parse(row.value);
    if (!Array.isArray(parsed)) return;
    ring = parsed.slice(-MAX_EVENTS);
  } catch (e) {
    studioLogger.warn('audit.hydrate_failed', { error: String(e) });
  }
}

function schedulePersist() {
  if (typeof indexedDB === 'undefined') return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistTimer = null;
    void idbPutKv(KV_KEY, JSON.stringify(ring.slice(-MAX_EVENTS))).catch((e) => {
      studioLogger.warn('audit.persist_failed', { error: String(e) });
    });
  }, 400);
}

/**
 * Eventos canónicos CRP-014: import_*, diagram_parse_failed, template_applied, override_changed, export_*.
 * @param {string} type
 * @param {Record<string, unknown>} details
 */
export function emitStudioEvent(type, details = {}) {
  const safe = /** @type {Record<string, unknown>} */ (sanitizeForAudit(details));
  const entry = {
    type,
    ts: new Date().toISOString(),
    traceId: typeof details.traceId === 'string' ? details.traceId : undefined,
    projectId: typeof details.projectId === 'string' ? details.projectId : undefined,
    details: safe,
  };
  ring.push(entry);
  if (ring.length > MAX_EVENTS) ring = ring.slice(-MAX_EVENTS);

  studioLogger.info(`studio.${type}`, { type, ...safe });
  sendTelemetryOptional({ event: type, ...safe });
  schedulePersist();
}
