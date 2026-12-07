// Prompt + robust parsing for AI Pin Understanding.

export const ANALYSIS_SCHEMA_FIELDS = [
  'title', 'description', 'tags', 'objects', 'dominantColors',
  'visualStyle', 'suggestedCategory', 'suggestedBoard',
];

// JSON Schema passed to providers that support constrained/structured output (e.g. Ollama `format`).
// `format` forces the model to emit this exact shape; we STILL parse defensively.
export const ANALYSIS_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
    objects: { type: 'array', items: { type: 'string' } },
    dominantColors: { type: 'array', items: { type: 'string' } },
    visualStyle: { type: 'string' },
    suggestedCategory: { type: 'string' },
    suggestedBoard: { type: ['string', 'null'] },
    uncertain: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'number' },
  },
  required: ['title', 'description', 'tags', 'objects', 'dominantColors', 'visualStyle', 'suggestedCategory', 'suggestedBoard'],
};

export function buildAnalysisPrompt(context = {}) {
  const existingBoards = Array.isArray(context.existingBoards) ? context.existingBoards : [];
  const boardHint = existingBoards.length
    ? `The user has these existing board names; if one fits well, suggest it by name in "suggestedBoard", otherwise suggest a concise new name or null: ${JSON.stringify(existingBoards.slice(0, 50))}.`
    : 'The user has no existing boards; suggest a concise board name in "suggestedBoard" only if one clearly fits, otherwise null.';

  return [
    'You are an expert image-analysis assistant for a visual-boarding app.',
    'Carefully EXAMINE THE ACTUAL PROVIDED IMAGE in full before answering.',
    'Report only what is genuinely visible in THIS specific image. Two different images must produce different, image-specific answers.',
    'Do NOT invent, guess, or hallucinate anything not supported by the image. Do NOT return generic placeholder text.',
    'If a field cannot be determined from the image, use "" (empty string) or [] (empty array); never fabricate.',
    '',
    'Return ONLY a single JSON object — no markdown, no code fences, no commentary before or after — with EXACTLY these keys:',
    '  "title": concise factual title for THIS image (<=80 chars); "" if nothing identifiable.',
    '  "description": 1-2 factual sentences describing what is actually visible (subjects, setting, notable details); "" if not derivable.',
    '  "tags": up to 12 short lowercase keywords that are true of this image; [] if none.',
    '  "objects": main visible objects and subjects in this image; [] if none.',
    '  "dominantColors": dominant colours in this image (common colour names or hex); [] if not derivable.',
    '  "visualStyle": visual style / aesthetic actually present (e.g. "minimalist photography", "flat illustration", "candid", "editorial", "macro"); "" if not derivable.',
    '  "suggestedCategory": one short category for this image (e.g. "interior design", "food", "nature", "architecture", "fashion", "travel"); "" if not derivable.',
    '  "suggestedBoard": concise board name string or null.',
    '  "uncertain": array of field names you are unsure about; [] if confident.',
    '  "confidence": number 0..1 reflecting overall confidence.',
    '',
    'Every field above is required in the JSON; fill what you can see, leave blank what you cannot. Do not pad.',
    boardHint,
  ].join('\n');
}

// Extract a JSON object from model output, tolerating code fences / surrounding prose / trailing commas.
export function extractJsonObject(text) {
  if (!text) return null;
  let s = String(text).trim();
  s = s.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  const tryParse = (x) => { try { return JSON.parse(x); } catch { return null; } };
  let v = tryParse(s); if (v && typeof v === 'object') return v;
  // find first {...} block (balanced braces)
  const start = s.indexOf('{');
  if (start >= 0) {
    let depth = 0; let inStr = false; let esc = false;
    for (let i = start; i < s.length; i++) {
      const ch = s[i];
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) { v = tryParse(s.slice(start, i + 1)); if (v) return v; break; } }
    }
  }
  // last resort: strip trailing commas
  const end = s.lastIndexOf('}');
  if (start >= 0 && end > start) { v = tryParse(s.slice(start, end + 1).replace(/,\s*([}\]])/g, '$1')); if (v) return v; }
  return null;
}

function str(v, max = 200) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
function strArr(v, maxItems = 20, maxLen = 60) {
  if (v == null) return [];
  // accept array, or comma/newline separated string
  let items = v;
  if (typeof v === 'string') items = v.split(/[,\n;]/);
  if (!Array.isArray(items)) return [];
  const out = []; const seen = new Set();
  for (const x of items) {
    const t = (typeof x === 'string' ? x : (typeof x === 'number' ? String(x) : '')).trim().slice(0, maxLen);
    if (!t) continue; const key = t.toLowerCase();
    if (seen.has(key)) continue; seen.add(key); out.push(t);
    if (out.length >= maxItems) break;
  }
  return out;
}

// Does a parsed object carry any usable content? (for retry decisions)
export function hasAnyContent(obj) {
  if (!obj || typeof obj !== 'object') return false;
  const t = normalizeAnalysis(obj, {});
  return Boolean(t.title || t.description || t.tags.length || t.objects.length || t.dominantColors.length || t.visualStyle || t.suggestedCategory || t.suggestedBoard);
}

// Normalize a raw model object into a safe PinAnalysis. Unknown fields -> blank. Never fabricate.
export function normalizeAnalysis(raw, { provider, model } = {}) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const suggestedBoardRaw = obj.suggestedBoard ?? obj.suggested_board ?? obj.board ?? null;
  let suggestedBoard = null;
  if (typeof suggestedBoardRaw === 'string' && suggestedBoardRaw.trim()) suggestedBoard = { name: suggestedBoardRaw.trim().slice(0, 80) };
  else if (suggestedBoardRaw && typeof suggestedBoardRaw === 'object' && typeof suggestedBoardRaw.name === 'string' && suggestedBoardRaw.name.trim()) {
    suggestedBoard = { name: suggestedBoardRaw.name.trim().slice(0, 80) };
  }
  const confidenceNum = Number(obj.confidence);
  // common key aliases for robustness across models
  const dominantColors = obj.dominantColors ?? obj.dominant_colors ?? obj.colors ?? obj.dominantColor ?? obj.dominant_color ?? obj.colours ?? obj.dominantColours ?? obj.palette;
  const visualStyle = obj.visualStyle ?? obj.visual_style ?? obj.style ?? obj.aesthetic ?? obj.visual_style_or_aesthetic;
  const suggestedCategory = obj.suggestedCategory ?? obj.suggested_category ?? obj.category ?? obj.suggested_category_name;
  return {
    title: str(obj.title, 120),
    description: str(obj.description ?? obj.caption ?? obj.summary, 1000),
    tags: strArr(obj.tags ?? obj.keywords, 12, 40).map((t) => t.toLowerCase()),
    objects: strArr(obj.objects ?? obj.subjects ?? obj.mainObjects ?? obj.main_objects, 20, 60),
    dominantColors: strArr(dominantColors, 10, 32),
    visualStyle: str(visualStyle, 120),
    suggestedCategory: str(suggestedCategory, 80),
    suggestedBoard,
    uncertain: strArr(obj.uncertain, 12, 40),
    confidence: Number.isFinite(confidenceNum) ? Math.max(0, Math.min(1, confidenceNum)) : 0,
    provider: provider || 'unknown',
    model: model || '',
    note: 'AI suggestion only — review and approve before saving. Fields may be blank when not derivable; nothing is saved automatically.',
  };
}
