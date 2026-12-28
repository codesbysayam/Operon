import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateFleetHealth, evaluateStepInvariants } from '../src/orchestrator/engine';
import type { AgentInfo, GovernancePolicy, WorkflowStep } from '../src/types';

const agent = undefined;
const step = (overrides: Partial<WorkflowStep> = {}): WorkflowStep => ({
  id: 'step-1',
  name: 'Process request',
  assignedAgent: 'agent-1',
  requiredSkill: 'review',
  status: 'pending',
  inputDescription: 'Test input',
  ...overrides,
});

const policy = (overrides: Partial<GovernancePolicy> = {}): GovernancePolicy => ({
  id: 'policy-1',
  name: 'Human review required',
  scope: 'workflow',
  enforcement: 'require_human',
  description: 'Require human approval for approval steps',
  active: true,
  violationCount: 0,
  ...overrides,
});

test('explicit approval requirement always requests human approval', () => {
  const result = evaluateStepInvariants(step({ requiresApproval: true }), agent, []);
  assert.equal(result.allowed, true);
  assert.equal(result.requiresApproval, true);
  assert.match(result.policyName ?? '', /POL-01/);
});

test('active require_human policy gates approval-named steps', () => {
  const result = evaluateStepInvariants(
    step({ name: 'Manager approval' }),
    agent,
    [policy({ name: 'Manager sign-off' })],
  );
  assert.deepEqual(result, {
    allowed: true,
    requiresApproval: true,
    policyName: 'Manager sign-off',
  });
});

test('inactive policies do not gate steps', () => {
  const result = evaluateStepInvariants(
    step({ name: 'Manager approval' }),
    agent,
    [policy({ active: false })],
  );
  assert.deepEqual(result, { allowed: true, requiresApproval: false });
});

test('require_human policy does not gate unrelated step names', () => {
  const result = evaluateStepInvariants(step({ name: 'Generate report' }), agent, [policy()]);
  assert.deepEqual(result, { allowed: true, requiresApproval: false });
});

test('audit-only policies do not convert a step into a human approval gate', () => {
  const result = evaluateStepInvariants(
    step({ name: 'Manager approval' }),
    agent,
    [policy({ enforcement: 'audit_log' })],
  );
  assert.deepEqual(result, { allowed: true, requiresApproval: false });
});

test('fleet health handles an empty agent fleet without NaN values', () => {
  const result = calculateFleetHealth([]);
  assert.deepEqual(result, {
    healthScore: 0,
    activeCount: 0,
    avgLatency: 0,
    totalCompleted: 0,
  });
});

test('fleet health aggregates active agents, latency and completed tasks', () => {
  const agents: AgentInfo[] = [
    { id: 'a', name: 'A', domain: 'ops', status: 'active', description: '', version: '1', successRate: 90, completedTasks: 10, skills: [], latencyMs: 100, invariants: [] },
    { id: 'b', name: 'B', domain: 'ops', status: 'idle', description: '', version: '1', successRate: 80, completedTasks: 5, skills: [], latencyMs: 200, invariants: [] },
  ];
  assert.deepEqual(calculateFleetHealth(agents), {
    healthScore: 85,
    activeCount: 1,
    avgLatency: 150,
    totalCompleted: 15,
  });
});
