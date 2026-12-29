import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL ??= 'https://example.supabase.co';
process.env.SUPABASE_PUBLISHABLE_KEY ??= 'test-publishable-key';

const { createAiProviderHeaders } = await import('../src/services/ai-service.js');

test('local AI provider can be used without an API key', () => {
  assert.deepEqual(
    createAiProviderHeaders('', 'http://127.0.0.1:11434/v1'),
    { 'Content-Type': 'application/json' }
  );
});

test('remote AI provider still requires an API key', () => {
  assert.throws(
    () => createAiProviderHeaders('', 'https://api.example.com/v1'),
    { code: 'AI_NOT_CONFIGURED' }
  );
});

test('configured AI provider receives the bearer token', () => {
  assert.deepEqual(
    createAiProviderHeaders('test-key', 'https://api.example.com/v1'),
    {
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-key'
    }
  );
});
