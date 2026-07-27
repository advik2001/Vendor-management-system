import type { RiskLevel } from "@/types/performance";

export interface RiskScoreInputs {
  qualityScore: number; // 0-100
  deliveryScore: number; // 0-100
  overduePaymentRate: number; // 0-1
  openIssueCount: number;
}

const WEIGHTS = {
  quality: 0.3,
  delivery: 0.3,
  payment: 0.25,
  issues: 0.15,
};

const LOW_THRESHOLD = 0.25;
const MEDIUM_THRESHOLD = 0.5;

/**
 * risk = weighted blend of (1 - qualityScore), (1 - deliveryScore), the overdue
 * payment rate, and open-issue count (capped at 5 issues = full weight) — each
 * normalized to 0-1, then bucketed into Low/Medium/High bands.
 */
export function calculateRiskScore(inputs: RiskScoreInputs): RiskLevel {
  const qualityRisk = 1 - inputs.qualityScore / 100;
  const deliveryRisk = 1 - inputs.deliveryScore / 100;
  const paymentRisk = inputs.overduePaymentRate;
  const issueRisk = Math.min(1, inputs.openIssueCount / 5);

  const weighted =
    qualityRisk * WEIGHTS.quality +
    deliveryRisk * WEIGHTS.delivery +
    paymentRisk * WEIGHTS.payment +
    issueRisk * WEIGHTS.issues;

  if (weighted < LOW_THRESHOLD) return "Low";
  if (weighted < MEDIUM_THRESHOLD) return "Medium";
  return "High";
}
