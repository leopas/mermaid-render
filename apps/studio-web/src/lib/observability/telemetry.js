/**
 * Telemetria opcional: só envia se `VITE_STUDIO_TELEMETRY_URL` estiver definido.
 * @param {Record<string, unknown>} payload
 */
export function sendTelemetryOptional(payload) {
  const url = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_STUDIO_TELEMETRY_URL : '';
  if (!url || typeof url !== 'string') return;
  try {
    const body = JSON.stringify({ ...payload, clientTs: new Date().toISOString() });
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      return;
    }
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignorar falhas de rede */
  }
}
