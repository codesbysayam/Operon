import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateFleetHealth, evaluatePolicySimulation } from '../src/orchestrator/invariants';
import type { AgentInfo, PolicyConfig } from '../src/types';

const policyConfig: PolicyConfig = {
  autoRefundLimit: 100,
  fraudReviewThreshold: 30,
  fraudEscalationThreshold: 70,
  requireApprovalForPolicyExceptions: true,
  requireApprovalForHighValueInvoices: 1000,
  requireApprovalForAccessElevation: true,
};

const agent = (overrides: Partial<AgentInfo> = {}): AgentInfo => ({
  id: 'agent-1',
  name: 'Operations Agent',
  role: 'planner',
  avatar: '',
  description: '',
  skills: [],
  status: 'idle',
  totalTasks: 0,
  accuracyRate: 0,
  ...overrides,
});

test('empty fleet returns stable zero metrics without NaN values', () => {
  assert.deepEqual(calculateFleetHealth([]), {
    totalAgents: 0,
    activeAgents: 0,
    averageLatencyMs: 0,
    averageAccuracyRate: 0,
    totalTasks: 0,
  });
});

test('fleet health aggregates active agents, latency, accuracy and task totals', () => {
  const result = calculateFleetHealth([
    agent({ id: 'a', status: 'active', avgLatencyMs: 100, accuracyRate: 90, totalTasks: 10 }),
    agent({ id: 'b', status: 'idle', avgLatencyMs: 200, accuracyRate: 80, totalTasks: 5 }),
  ]);

  assert.deepEqual(result, {
    totalAgents: 2,
    activeAgents: 1,
    averageLatencyMs: 150,
    averageAccuracyRate: 85,
    totalTasks: 15,
  });
});

test('amount above the configured refund cap requires human review', () => {
  const result = evaluatePolicySimulation(150, 10, 'SUPPORT', policyConfig);
  assert.equal(result.verdict, 'HUMAN_REVIEW');
  assert.equal(result.rule, 'RULE_MONETARY_CAP_EXCEEDED');
});

test('high-value amount at or above manager threshold requires manager approval', () => {
  const result = evaluatePolicySimulation(1000, 10, 'SUPPORT', policyConfig);
  assert.equal(result.verdict, 'MANAGER_APPROVAL');
  assert.equal(result.rule, 'RULE_MONETARY_CAP_EXCEEDED');
});

test('critical fraud risk is rejected before ordinary review', () => {
  const result = evaluatePolicySimulation(50, 70, 'SUPPORT', policyConfig);
  assert.equal(result.verdict, 'REJECT');
  assert.equal(result.rule, 'RULE_CRITICAL_FRAUD_ESCALATION');
});

test('elevated fraud risk requires specialist review', () => {
  const result = evaluatePolicySimulation(50, 30, 'SUPPORT', policyConfig);
  assert.equal(result.verdict, 'HUMAN_REVIEW');
  assert.equal(result.rule, 'RULE_ANOMALY_REVIEW_REQUIRED');
});

test('amount and risk within configured limits are automatically approved', () => {
  const result = evaluatePolicySimulation(50, 10, 'SUPPORT', policyConfig);
  assert.equal(result.verdict, 'AUTO_APPROVE');
  assert.equal(result.rule, 'RULE_AUTOMATED_COMPLIANCE_PASS');
});

test('finance category uses the high-value invoice limit', () => {
  const belowInvoiceLimit = evaluatePolicySimulation(500, 10, 'FINANCE', policyConfig);
  const aboveInvoiceLimit = evaluatePolicySimulation(1100, 10, 'FINANCE', policyConfig);
  assert.equal(belowInvoiceLimit.verdict, 'AUTO_APPROVE');
  assert.equal(aboveInvoiceLimit.verdict, 'MANAGER_APPROVAL');
});
