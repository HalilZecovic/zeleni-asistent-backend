import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL ??= 'https://example.supabase.co';
process.env.SUPABASE_PUBLISHABLE_KEY ??= 'test-publishable-key';

const {
  createAiModelOptions,
  createAiProviderHeaders,
  getAiRequestTimeout
} = await import('../src/services/ai-service.js');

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

test('local Qwen 3 disables its extended thinking mode', () => {
  assert.deepEqual(
    createAiModelOptions('qwen3:4b', 'http://127.0.0.1:11434/v1'),
    { think: false }
  );
});

test('other models and remote providers keep their default options', () => {
  assert.deepEqual(
    createAiModelOptions('qwen2.5:3b', 'http://127.0.0.1:11434/v1'),
    {}
  );
  assert.deepEqual(
    createAiModelOptions('qwen3:4b', 'https://api.example.com/v1'),
    {}
  );
});

test('local AI receives a longer timeout than remote AI', () => {
  assert.equal(getAiRequestTimeout('http://127.0.0.1:11434/v1'), 120000);
  assert.equal(getAiRequestTimeout('https://api.example.com/v1'), 30000);
});
