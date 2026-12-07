import { AiUnavailableError, AiPinUnderstandingProvider, UnsupportedImageError } from './provider.js';
import { buildAnalysisPrompt, extractJsonObject, normalizeAnalysis, hasAnyContent, ANALYSIS_JSON_SCHEMA } from './prompt.js';
import { sniffImageMime } from '../images.js';

// Local Ollama provider (open-source, runs on your machine, no API key, no paid service).
// Default model 'qwen2.5vl:3b' (Apache-2.0, vision, reliable structured output): `ollama pull qwen2.5vl:3b`.
// 'moondream' is a lighter caption-only fallback. Requires Ollama running. AI_MODEL overrides.
export class OllamaProvider extends AiPinUnderstandingProvider {
  constructor({ baseUrl, model, timeoutMs = 60_000 } = {}) {
    super();
    this.baseUrl = (baseUrl || 'http://localhost:11434').replace(/\/+$/, '');
    this.model = model || 'qwen2.5vl:3b';
    this.timeoutMs = timeoutMs;
  }
  get id() { return 'ollama'; }

  async _chat(body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let res;
    try {
      res = await fetch(`${this.baseUrl}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
    } catch (e) { clearTimeout(timer); throw new AiUnavailableError(`Could not reach Ollama at ${this.baseUrl}: ${e.message}`, { cause: e }); }
    clearTimeout(timer);
    return res;
  }

  async healthCheck() {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${this.baseUrl}/api/tags`, { signal: controller.signal }).finally(() => clearTimeout(timer));
      if (!res.ok) return { ok: false, provider: this.id, model: this.model, detail: `Ollama returned ${res.status}` };
      const json = await res.json().catch(() => ({}));
      const models = (json.models || []).map((m) => m.name);
      const hasModel = models.length === 0 || models.some((n) => n === this.model || n.startsWith(this.model + ':') || n.split(':')[0] === this.model.split(':')[0]);
      return { ok: true, provider: this.id, model: this.model, modelPresent: hasModel, availableModels: models, detail: hasModel ? 'ready' : `model '${this.model}' not pulled; run: ollama pull ${this.model}` };
    } catch (e) { return { ok: false, provider: this.id, model: this.model, detail: `unreachable: ${e.message}` }; }
  }

  // One inference attempt with a chosen `format`. Returns raw text content.
  async _attemptOnce(messages, format) {
    const body = { model: this.model, stream: false, think: false, options: { temperature: 0, num_predict: 1024 }, messages };
    if (format !== undefined) body.format = format;
    const res = await this._chat(body);
    if (!res.ok) { const txt = await res.text().catch(() => ''); throw new AiUnavailableError(`Ollama returned ${res.status}: ${txt.slice(0, 200)}`); }
    const json = await res.json().catch(() => { throw new AiUnavailableError('Ollama returned non-JSON response.'); });
    return json?.message?.content ?? json?.response ?? '';
  }

  async analyzeImage({ imageBuffer, mimeType, context = {} }) {
    if (!imageBuffer || imageBuffer.length === 0) throw new UnsupportedImageError('Empty image.');
    const sniffed = sniffImageMime(imageBuffer);
    if (!sniffed) throw new UnsupportedImageError('Unsupported or corrupt image; cannot analyze.');
    const b64 = imageBuffer.toString('base64');
    const messages = [{ role: 'user', content: buildAnalysisPrompt(context), images: [b64] }];

    // Try increasingly permissive output modes. Require valid structured output; safely handle malformed.
    // 1) JSON-schema constrained  2) JSON mode  3) no format + robust extraction
    const modes = [ANALYSIS_JSON_SCHEMA, 'json', undefined];
    let best = null; let lastErr = null; let lastRaw = '';
    for (const fmt of modes) {
      try {
        const raw = await this._attemptOnce(messages, fmt);
        lastRaw = raw;
        const parsed = extractJsonObject(raw);
        if (parsed && hasAnyContent(parsed)) { best = parsed; break; }
        if (parsed && !best) best = parsed; // keep something parseable as last resort
      } catch (e) {
        lastErr = e;
        // If a strict `format` isn't supported, fall through to next mode; else remember.
        if (!(fmt === ANALYSIS_JSON_SCHEMA || fmt === 'json')) lastErr = e;
      }
    }

    if (!best && lastErr && !lastRaw) throw lastErr; // provider truly failed

    const analysis = normalizeAnalysis(best || {}, { provider: this.id, model: this.model });
    if (!best) analysis.note += ' The model output could not be parsed; no structured output extracted; fields left blank. Retry or enter manually.';
    else if (!hasAnyContent(best)) analysis.note += ' The model did not identify enough detail; fields may be blank. Retry or enter manually.';
    // Never store raw image; no PII logging here. Nothing is persisted by this method.
    return analysis;
  }
}
