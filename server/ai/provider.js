// Provider-agnostic AI Pin Understanding interface.
// Concrete providers implement `analyzeImage`. Nothing here persists anything.

export class AiUnavailableError extends Error {
  constructor(message, { cause = null, code = 'ai_unavailable' } = {}) {
    super(message); this.name = 'AiUnavailableError'; this.code = code; if (cause) this.cause = cause;
  }
}
export class UnsupportedImageError extends Error {
  constructor(message) { super(message); this.name = 'UnsupportedImageError'; this.code = 'unsupported_image'; }
}
export class AiRateLimitError extends AiUnavailableError {
  constructor(message) { super(message, { code: 'ai_rate_limited' }); this.name = 'AiRateLimitError'; }
}

/**
 * @typedef {Object} PinAnalysis
 * @property {string} title              suggested title ('' if not derivable)
 * @property {string} description        suggested description ('' if not derivable)
 * @property {string[]} tags             relevant tags/keywords
 * @property {string[]} objects          main objects/subjects
 * @property {string[]} dominantColors   dominant colours
 * @property {string} visualStyle        visual style / aesthetic ('' if not derivable)
 * @property {string} suggestedCategory  suggested category ('' if not derivable)
 * @property {{name:string}|null} suggestedBoard  suggested board name where appropriate, else null
 * @property {string[]} uncertain        field names the model flagged as low-confidence
 * @property {number} confidence         0..1 overall confidence (best-effort; 0 if unknown)
 * @property {string} provider           provider id
 * @property {string} model              model id
 * @property {string} note               honest caveat text
 */

export function emptyAnalysis(provider, model) {
  return {
    title: '', description: '', tags: [], objects: [], dominantColors: [],
    visualStyle: '', suggestedCategory: '', suggestedBoard: null,
    uncertain: [], confidence: 0, provider, model, note: '',
  };
}

/**
 * Provider interface. Concrete classes must implement:
 *   async analyzeImage(input) -> PinAnalysis
 *   async healthCheck() -> { ok, provider, model, detail }
 */
export class AiPinUnderstandingProvider {
  get id() { return 'base'; }
  // eslint-disable-next-line no-unused-vars
  async analyzeImage(_input) { throw new AiUnavailableError('AI provider not implemented.'); }
  async healthCheck() { return { ok: false, provider: this.id, model: null, detail: 'not implemented' }; }
}
