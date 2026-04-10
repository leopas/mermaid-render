/** @typedef {{ line?: number, hint?: string }} RenderErrorDetails */

export const ErrorCodes = {
  EMPTY_SOURCE: 'EMPTY_SOURCE',
  MISSING_GRAPH_HEADER: 'MISSING_GRAPH_HEADER',
  NO_NODES: 'NO_NODES',
  PARSE_ERROR: 'PARSE_ERROR',
};

export class RenderError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {RenderErrorDetails} [details]
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'RenderError';
    this.code = code;
    this.details = details;
  }
}
