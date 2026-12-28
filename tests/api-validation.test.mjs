import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

const port = 41000 + (process.pid % 10000);
const baseUrl = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  server = spawn(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'server.ts'], {
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), GEMINI_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let lastError;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`API server exited early (code ${server.exitCode}).`);
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch (error) {
      lastError = error;
    }
    await delay(250);
  }
  server.kill('SIGTERM');
  throw new Error(`API server did not become ready: ${lastError || 'timeout'}`);
});

after(() => {
  if (server && server.exitCode === null) server.kill('SIGTERM');
});

async function post(path, body, headers = { 'content-type': 'application/json' }) {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body,
  });
}

test('rejects missing and non-object generation payloads', async () => {
  const missing = await post('/api/gemini/generate', JSON.stringify({}));
  assert.equal(missing.status, 400);
  const array = await post('/api/gemini/generate', JSON.stringify([]));
  assert.equal(array.status, 400);
});

test('rejects unsupported model and oversized prompt fields', async () => {
  const model = await post('/api/gemini/generate', JSON.stringify({ prompt: 'hello', model: 'unapproved-model' }));
  assert.equal(model.status, 400);
  const prompt = await post('/api/gemini/generate', JSON.stringify({ prompt: 'x'.repeat(12001) }));
  assert.equal(prompt.status, 400);
});

test('rejects invalid orchestration policy limits', async () => {
  const response = await post('/api/gemini/orchestrate', JSON.stringify({ policyLimit: '100' }));
  assert.equal(response.status, 400);
});

test('rejects invalid webhook payload shapes and workspace values', async () => {
  const arrayPayload = await post('/api/events', JSON.stringify({ type: 'Refund Request', payload: [] }));
  assert.equal(arrayPayload.status, 400);
  const invalidWorkspace = await post('/api/events', JSON.stringify({ type: 'Refund Request', workspace: 'x'.repeat(65) }));
  assert.equal(invalidWorkspace.status, 400);
});

test('returns a safe JSON 400 for malformed JSON', async () => {
  const response = await post('/api/events', '{broken');
  assert.equal(response.status, 400);
  assert.match(response.headers.get('content-type') || '', /application\\/json/);
  assert.deepEqual(await response.json(), { error: 'Request body must contain valid JSON.' });
});

test('returns a safe JSON 413 for request bodies over 256kb', async () => {
  const response = await post('/api/events', JSON.stringify({ type: 'x', payload: 'x'.repeat(270 * 1024) }));
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { error: 'Request body exceeds the 256kb limit.' });
});

test('accepts a valid webhook and returns its event identifier', async () => {
  const response = await post('/api/events', JSON.stringify({ type: 'Refund Request', workspace: 'support', payload: { ticketId: 'test-1' } }));
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.success, true);
  assert.match(result.eventId, /^evt_/);
});
