/**
 * Evita dependência circular exportPipeline ↔ store: contexto mínimo para auditoria.
 * @type {() => { projectId?: string }}
 */
let provider = () => ({});

/** @param {() => { projectId?: string }} fn */
export function setStudioAuditContextProvider(fn) {
  provider = fn;
}

export function getStudioAuditContext() {
  try {
    return provider();
  } catch {
    return {};
  }
}
