import { config, aiEffectiveBaseUrl, aiEffectiveModel } from '../config.js';
import { AiUnavailableError } from './provider.js';
import { OllamaProvider } from './ollama.js';
import { OpenAICompatibleProvider } from './openai-compatible.js';

// Facade = modular "AiPinUnderstanding" service. Provider-agnostic; swap provider without UI rework.
export function getAiProvider() {
  const p = config.aiProvider;
  if (p === 'none') return null;
  if (p === 'ollama') {
    return new OllamaProvider({ baseUrl: aiEffectiveBaseUrl(), model: aiEffectiveModel(), timeoutMs: config.aiTimeoutMs });
  }
  if (p === 'openai-compatible') {
    return new OpenAICompatibleProvider({ baseUrl: aiEffectiveBaseUrl(), model: aiEffectiveModel(), apiKey: config.aiApiKey, timeoutMs: config.aiTimeoutMs });
  }
  // Unknown provider name -> treat as unavailable (honest).
  return null;
}

// Public, non-secret status for the client. NEVER include apiKey.
export async function aiStatus() {
  const provider = getAiProvider();
  if (!provider) return { enabled: false, provider: config.aiProvider, model: null, message: 'AI is not configured. Manual pin creation is available.' };
  let health = { ok: false };
  try { health = await provider.healthCheck(); } catch (e) { health = { ok: false, detail: e.message }; }
  return {
    enabled: true,
    provider: provider.id,
    model: aiEffectiveModel() || null,
    ready: !!health.ok,
    modelPresent: health.modelPresent,
    message: health.ok ? 'AI Pin Understanding is available.' : `AI configured but not ready: ${health.detail || 'unavailable'}. Manual pin creation is available.`,
    // no keys
  };
}

// Run analysis. Returns { analysis }. Never persists. Throws AiUnavailableError / UnsupportedImageError.
export async function analyzeImage({ imageBuffer, mimeType, context }) {
  const provider = getAiProvider();
  if (!provider) throw new AiUnavailableError('AI provider not configured. Use manual entry.');
  return provider.analyzeImage({ imageBuffer, mimeType, context });
}

export { AiUnavailableError } from './provider.js';
export { UnsupportedImageError } from './provider.js';
