export class TemplateEngineError extends Error {
  /**
   * @param {string} message
   * @param {{ cause?: unknown }} [opts]
   */
  constructor(message, opts = {}) {
    super(message);
    this.name = 'TemplateEngineError';
    if (opts.cause !== undefined) this.cause = opts.cause;
  }
}
