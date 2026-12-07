import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractJsonObject, normalizeAnalysis, hasAnyContent, buildAnalysisPrompt, ANALYSIS_JSON_SCHEMA } from '../server/ai/prompt.js';

test('prompt explicitly requests all 8 fields + no fabrication + image-specific', () => {
  const p = buildAnalysisPrompt({ existingBoards: ['Travel'] });
  for (const k of ['title', 'description', 'tags', 'objects', 'dominantColors', 'visualStyle', 'suggestedCategory', 'suggestedBoard']) {
    assert.ok(p.includes(`"${k}"`), 'prompt mentions ' + k);
  }
  assert.match(p, /never invent|do NOT invent/i);
  assert.match(p, /actual image|actually visible|this specific image/i);
  assert.match(p, /Two different images/i);
  assert.match(p, /Travel/); // board context
});

test('ANALYSIS_JSON_SCHEMA requires the 8 core fields', () => {
  const req = ANALYSIS_JSON_SCHEMA.required;
  for (const k of ['title', 'description', 'tags', 'objects', 'dominantColors', 'visualStyle', 'suggestedCategory', 'suggestedBoard']) assert.ok(req.includes(k), k);
});

test('extractJsonObject handles code fences, prose, trailing commas, nesting', () => {
  assert.deepEqual(extractJsonObject('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(extractJsonObject('Here you go: {"a":1} hope that helps'), { a: 1 });
  assert.deepEqual(extractJsonObject('{"a":1,}'), { a: 1 });
  assert.deepEqual(extractJsonObject('{"a":{"b":[1,2]},"c":"x}y"}'), { a: { b: [1, 2] }, c: 'x}y' });
  assert.deepEqual(extractJsonObject('{"title":"t","tags":["a","b"],}'), { title: 't', tags: ['a', 'b'] });
  assert.equal(extractJsonObject('not json at all'), null);
  assert.equal(extractJsonObject(''), null);
});

test('normalizeAnalysis: all 8 fields, aliases, no fabrication, blank-when-unknown', () => {
  const full = normalizeAnalysis({
    title: 'Cafe', description: 'A cafe interior', tags: ['cafe', 'coffee'], objects: ['table', 'chair'],
    dominantColors: ['brown', 'cream'], visualStyle: 'candid', suggestedCategory: 'food', suggestedBoard: 'Eats', confidence: 0.9,
  }, { provider: 'ollama', model: 'qwen2.5vl:3b' });
  assert.equal(full.title, 'Cafe'); assert.equal(full.description, 'A cafe interior');
  assert.deepEqual(full.tags, ['cafe', 'coffee']); assert.deepEqual(full.objects, ['table', 'chair']);
  assert.deepEqual(full.dominantColors, ['brown', 'cream']); assert.equal(full.visualStyle, 'candid');
  assert.equal(full.suggestedCategory, 'food'); assert.equal(full.suggestedBoard.name, 'Eats'); assert.equal(full.confidence, 0.9);
  assert.equal(full.provider, 'ollama'); assert.equal(full.model, 'qwen2.5vl:3b');
  // aliases
  const aliased = normalizeAnalysis({ caption: 'x', keywords: 'a, b', subjects: ['s'], dominant_colors: ['red'], visual_style: 'flat', category: 'art', suggested_board: 'Art' }, {});
  assert.equal(aliased.description, 'x'); assert.deepEqual(aliased.tags, ['a', 'b']); assert.deepEqual(aliased.objects, ['s']);
  assert.deepEqual(aliased.dominantColors, ['red']); assert.equal(aliased.visualStyle, 'flat'); assert.equal(aliased.suggestedCategory, 'art'); assert.equal(aliased.suggestedBoard.name, 'Art');
  // no fabrication: missing -> blank
  const empty = normalizeAnalysis({}, {});
  assert.equal(empty.title, ''); assert.equal(empty.description, ''); assert.deepEqual(empty.tags, []); assert.deepEqual(empty.objects, []);
  assert.deepEqual(empty.dominantColors, []); assert.equal(empty.visualStyle, ''); assert.equal(empty.suggestedCategory, ''); assert.equal(empty.suggestedBoard, null);
  // tags dedupe + lowercase; confidence clamped
  assert.deepEqual(normalizeAnalysis({ tags: ['A', 'a', 'b'], confidence: 5 }, {}).tags, ['a', 'b']);
  assert.equal(normalizeAnalysis({ confidence: 5 }, {}).confidence, 1);
  assert.equal(normalizeAnalysis({ confidence: 'x' }, {}).confidence, 0);
});

test('hasAnyContent distinguishes empty vs filled', () => {
  assert.equal(hasAnyContent({}), false);
  assert.equal(hasAnyContent({ title: '', tags: [], dominantColors: [] }), false);
  assert.equal(hasAnyContent({ dominantColors: ['red'] }), true);
  assert.equal(hasAnyContent({ title: 'x' }), true);
});
