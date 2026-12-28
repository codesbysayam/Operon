import type { AgentInfo, PolicyConfig } from '../types';

export type PolicyVerdict = 'AUTO_APPROVE' | 'HUMAN_REVIEW' | 'MANAGER_APPROVAL' | 'REJECT';

export interface PolicyEvaluation {
  verdict: PolicyVerdict;
  reason: string;
  rule: string;
}

export interface FleetHealthMetrics {
  totalAgents: number;
  activeAgents: number;
  averageLatencyMs: number;
  averageAccuracyRate: number;
  totalTasks: number;
}

/**
 * Calculate stable, deterministic fleet metrics from the agent registry.
 * Missing latency values are treated as zero; non-finite metric values are ignored.
 */
export function calculateFleetHealth(agents: readonly AgentInfo[]): FleetHealthMetrics {
  if (agents.length === 0) {
    return {
      totalAgents: 0,
      activeAgents: 0,
      averageLatencyMs: 0,
      averageAccuracyRate: 0,
      totalTasks: 0,
    };
  }

  const latencies = agents
    .map((agent) => agent.avgLatencyMs ?? 0)
    .filter((value) => Number.isFinite(value) && value >= 0);
  const accuracies = agents
    .map((agent) => agent.accuracyRate)
    .filter((value) => Number.isFinite(value) && value >= 0);
  const taskCounts = agents
    .map((agent) => agent.totalTasks)
    .filter((value) => Number.isFinite(value) && value >= 0);

  const average = (values: number[]) =>
    values.length === 0 ? 0 : Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100;

  return {
    totalAgents: agents.length,
    activeAgents: agents.filter((agent) => agent.status === 'active').length,
    averageLatencyMs: average(latencies),
    averageAccuracyRate: average(accuracies),
    totalTasks: taskCounts.reduce((sum, value) => sum + value, 0),
  };
}

/**
 * Evaluate the monetary and fraud-risk boundaries used by the Governance simulator.
 * Monetary caps take precedence so high-value transactions always route to a human gate.
 */
export function evaluatePolicySimulation(
  amount: number,
  risk: number,
  category: string | undefined,
  policyConfig: PolicyConfig,
): PolicyEvaluation {
  let verdict: PolicyVerdict = 'AUTO_APPROVE';
  let reason = '';
  let rule = 'RULE_STANDARD_AUTO_APPROVE';

  const monetaryLimit = category === 'FINANCE'
    ? policyConfig.requireApprovalForHighValueInvoices
    : policyConfig.autoRefundLimit;

  if (amount > monetaryLimit) {
    verdict = amount >= 1000 ? 'MANAGER_APPROVAL' : 'HUMAN_REVIEW';
    reason = `Amount ($${amount.toFixed(2)}) exceeds configured monetary limit ($${monetaryLimit}.00). Release Guardian human sign-off required.`;
    rule = 'RULE_MONETARY_CAP_EXCEEDED';
  } else if (risk >= policyConfig.fraudEscalationThreshold) {
    verdict = 'REJECT';
    reason = `Anomaly Risk score (${risk}/100) breaches critical fraud escalation barrier (${policyConfig.fraudEscalationThreshold}). Immediate policy rejection.`;
    rule = 'RULE_CRITICAL_FRAUD_ESCALATION';
  } else if (risk >= policyConfig.fraudReviewThreshold) {
    verdict = 'HUMAN_REVIEW';
    reason = `Anomaly Risk score (${risk}/100) exceeds standard automated threshold (${policyConfig.fraudReviewThreshold}). Paused for fraud specialist review.`;
    rule = 'RULE_ANOMALY_REVIEW_REQUIRED';
  } else {
    reason = `Amount ($${amount.toFixed(2)}) and Risk score (${risk}/100) within configured limits. Release Guardian authorizes automated pass.`;
    rule = 'RULE_AUTOMATED_COMPLIANCE_PASS';
  }

  return { verdict, reason, rule };
}
