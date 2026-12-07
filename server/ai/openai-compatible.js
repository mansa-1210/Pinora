import { AiUnavailableError, AiPinUnderstandingProvider, UnsupportedImageError } from './provider.js';
import { buildAnalysisPrompt, extractJsonObject, normalizeAnalysis, hasAnyContent, ANALYSIS_JSON_SCHEMA } from './prompt.js';
import { sniffImageMime } from '../images.js';

// Adapter for any OpenAI-compatible chat-completions endpoint with vision.
// Keys come ONLY from server env (AI_API_KEY); never exposed to the client.
export class OpenAICompatibleProvider extends AiPinUnderstandingProvider {
  constructor({ baseUrl, model, apiKey, timeoutMs = 60_000 } = {}) {
    super();
    this.baseUrl = (baseUrl || '').replace(/\/+$/, '');
    this.model = model || '';
    this.apiKey = apiKey || '';
    this.timeoutMs = timeoutMs;
  }
  get id() { return 'openai-compatible'; }

  async healthCheck() {
    if (!this.baseUrl) return { ok: false, provider: this.id, model: this.model, detail: 'AI_BASE_URL not configured' };
    if (!this.model) return { ok: false, provider: this.id, model: this.model, detail: 'AI_MODEL not configured' };
    return { ok: true, provider: this.id, model: this.model, detail: this.apiKey ? 'configured (key present, not shown)' : 'no API key set' };
  }

  async _callOnce(messages, responseFormat) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let res;
    try {
      res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}) },
        body: JSON.stringify({ model: this.model, temperature: 0, messages, ...(responseFormat ? { response_format: responseFormat } : {}) }),
        signal: controller.signal,
      });
    } catch (e) { clearTimeout(timer); throw new AiUnavailableError(`AI provider unreachable: ${e.message}`, { cause: e }); }
    clearTimeout(timer);
    if (res.status === 429) throw new AiUnavailableError('AI provider rate limit / quota exhausted.', { code: 'ai_rate_limited' });
    if (!res.ok) { const t = await res.text().catch(() => ''); throw new AiUnavailableError(`AI provider returned ${res.status}: ${t.slice(0, 200)}`); }
    const json = await res.json().catch(() => { throw new AiUnavailableError('AI provider returned non-JSON.'); });
    return json?.choices?.[0]?.message?.content ?? '';
  }

  async analyzeImage({ imageBuffer, mimeType, context = {} }) {
    if (!this.baseUrl || !this.model) throw new AiUnavailableError('OpenAI-compatible provider not configured (need AI_BASE_URL + AI_MODEL).');
    if (!imageBuffer || imageBuffer.length === 0) throw new UnsupportedImageError('Empty image.');
    const sniffed = sniffImageMime(imageBuffer) || mimeType;
    if (!sniffed) throw new UnsupportedImageError('Unsupported or corrupt image.');
    const dataUrl = `data:${sniffed};base64,${imageBuffer.toString('base64')}`;
    const messages = [{ role: 'user', content: [{ type: 'text', text: buildAnalysisPrompt(context) }, { type: 'image_url', image_url: { url: dataUrl } }] }];

    const modes = [
      { type: 'json_schema', json_schema: { name: 'pin_analysis', strict: true, schema: ANALYSIS_JSON_SCHEMA } },
      { type: 'json_object' },
      undefined,
    ];
    let best = null; let lastErr = null; let lastRaw = '';
    for (const rf of modes) {
      try {
        const raw = await this._callOnce(messages, rf);
        lastRaw = raw;
        const parsed = extractJsonObject(raw);
        if (parsed && hasAnyContent(parsed)) { best = parsed; break; }
        if (parsed && !best) best = parsed;
      } catch (e) { lastErr = e; }
    }
    if (!best && lastErr && !lastRaw) throw lastErr;
    const analysis = normalizeAnalysis(best || {}, { provider: this.id, model: this.model });
    if (!best) analysis.note += ' No structured output could be extracted; fields left blank. Retry or enter manually.';
    return analysis;
  }
}
