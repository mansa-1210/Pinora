import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function str(name, fallback = '') {
  const v = process.env[name];
  return v === undefined || v === null || v === '' ? fallback : String(v);
}
function int(name, fallback) {
  const v = parseInt(process.env[name] ?? '', 10);
  return Number.isFinite(v) ? v : fallback;
}
function bool(name, fallback = false) {
  const v = process.env[name];
  if (v === undefined || v === null || v === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
}

export const config = {
  env: str('NODE_ENV', 'development'),
  port: int('PORT', 3000),
  host: str('HOST', '127.0.0.1'),
  // Public base URL used for generating share links. Falls back to request-derived origin.
  baseUrl: str('PUBLIC_BASE_URL', ''),
  root,
  // Session
  sessionTtlHours: int('SESSION_TTL_HOURS', 24 * 7),
  sessionSecret: str('SESSION_SECRET', ''),
  // Cookies
  secureCookies: bool('SECURE_COOKIES', false),
  // Data storage
  dataDir: str('PINORA_DATA_DIR', path.join(root, 'data')),
  uploadDir: str('PINORA_UPLOAD_DIR', ''), // defaults to dataDir/uploads
  dbPath: str('PINORA_DB_PATH', ''), // defaults to dataDir/pinora.sqlite
  // Uploads
  maxUploadBytes: int('MAX_UPLOAD_BYTES', 8 * 1024 * 1024), // 8 MiB
  maxImageDimensionNote: 'Images larger than MAX_UPLOAD_BYTES are rejected; format validated by magic bytes.',
  // Rate limiting
  loginRateLimit: int('LOGIN_RATE_LIMIT', 10), // attempts per window per key
  loginRateWindowMs: int('LOGIN_RATE_WINDOW_MS', 60_000),
  registerRateLimit: int('REGISTER_RATE_LIMIT', 5),
  registerRateWindowMs: int('REGISTER_RATE_WINDOW_MS', 60_000),
  aiRateLimit: int('AI_RATE_LIMIT', 20), // AI analyses per window per user
  aiRateWindowMs: int('AI_RATE_WINDOW_MS', 60_000),
  // AI provider configuration (server-side only; never sent to client)
  aiProvider: str('AI_PROVIDER', 'ollama').toLowerCase(),
  aiBaseUrl: str('AI_BASE_URL', ''), // provider base; defaults per provider
  aiModel: str('AI_MODEL', ''),
  aiApiKey: str('AI_API_KEY', ''), // server-side secret; never exposed
  aiTimeoutMs: int('AI_TIMEOUT_MS', 180_000),
  aiMaxImageBytes: int('AI_MAX_IMAGE_BYTES', 8 * 1024 * 1024),
};

if (!config.uploadDir) config.uploadDir = path.join(config.dataDir, 'uploads');
if (!config.dbPath) config.dbPath = path.join(config.dataDir, 'pinora.sqlite');

// Defaults per provider (only used when AI_BASE_URL unset)
export const AI_DEFAULTS = {
  // 'qwen2.5vl:3b' reliably emits structured output; 'moondream' is a lighter caption-only fallback.
  ollama: { baseUrl: 'http://localhost:11434', model: 'qwen2.5vl:3b' },
  'openai-compatible': { baseUrl: '', model: '' },
  none: { baseUrl: '', model: '' },
};

export function aiEffectiveBaseUrl() {
  const d = AI_DEFAULTS[config.aiProvider] || {};
  return (config.aiBaseUrl || d.baseUrl || '').replace(/\/+$/, '');
}
export function aiEffectiveModel() {
  const d = AI_DEFAULTS[config.aiProvider] || {};
  return config.aiModel || d.model || '';
}
