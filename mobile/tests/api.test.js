import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000/api/v1';
const { ApiError, apiRequest } = await import('../src/api/client.js');
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('API client sends JSON and the user bearer token', async () => {
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'http://localhost:3000/api/v1/plants');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer access-token');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(options.body), { nickname: 'Monstera' });
    return { ok: true, status: 201, json: async () => ({ data: { id: 'plant-id' } }) };
  };

  assert.deepEqual(
    await apiRequest('/plants', { method: 'POST', token: 'access-token', body: { nickname: 'Monstera' } }),
    { id: 'plant-id' }
  );
});

test('API client exposes server JSON errors', async () => {
  globalThis.fetch = async () => ({
    ok: false,
    status: 401,
    json: async () => ({ error: { code: 'INVALID_TOKEN', message: 'Token nije važeći.' } })
  });

  await assert.rejects(
    apiRequest('/plants', { token: 'bad-token' }),
    (error) => error instanceof ApiError
      && error.status === 401
      && error.code === 'INVALID_TOKEN'
  );
});

test('API client accepts empty 204 responses', async () => {
  globalThis.fetch = async () => ({ ok: true, status: 204 });
  assert.equal(await apiRequest('/plants/plant-id', { method: 'DELETE', token: 'access-token' }), null);
});
