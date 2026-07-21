import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFallbackAnswer } from './aiFallback.js';

test('creates a helpful fallback answer from a question', () => {
  const answer = buildFallbackAnswer('What is React?');
  assert.match(answer, /React/i);
  assert.match(answer, /fallback/i);
});

test('returns a friendly greeting for hello', () => {
  const answer = buildFallbackAnswer('hello');
  assert.match(answer, /hello/i);
});
