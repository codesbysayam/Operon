import assert from 'node:assert/strict';
import test from 'node:test';
import { runMultiAgentPipeline } from '../src/orchestrator/engine';

const originalFetch = globalThis.fetch;

test('live mode rejects non-2xx responses instead of returning demo output', async () => {
  globalThis.fetch = (async () => new Response('unavailable', { status: 503 })) as typeof fetch;
  try {
    await assert.rejects(
      runMultiAgentPipeline('process refund', 'live'),
      /Live orchestration failed: HTTP 503/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('live mode rejects malformed payloads instead of returning demo output', async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ result: 'not-a-pipeline' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })) as typeof fetch;
  try {
    await assert.rejects(
      runMultiAgentPipeline('process refund', 'live'),
      /invalid response: expected a steps array/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('live mode returns a valid server pipeline unchanged', async () => {
  const payload = {
    steps: [{ id: 'server-step', status: 'completed' }],
    overallConfidence: 73,
    recommendedAction: 'ESCALATE_TO_SENIOR' as const,
    reasoning: ['Server response'],
  };
  globalThis.fetch = (async () => new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })) as typeof fetch;
  try {
    assert.deepEqual(await runMultiAgentPipeline('process refund', 'live'), payload);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('demo mode remains deterministic and does not call the live endpoint', async () => {
  globalThis.fetch = (async () => {
    throw new Error('fetch must not be called in demo mode');
  }) as typeof fetch;
  try {
    const result = await runMultiAgentPipeline('process refund', 'demo');
    assert.equal(result.steps.length, 4);
    assert.equal(result.recommendedAction, 'APPROVE');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
