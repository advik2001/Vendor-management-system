import type { RiskLevel } from "@/types/performance";
import type { ScoreTone } from "@/components/common/ScoreCard";

export function toneForScore(score: number): ScoreTone {
  if (score >= 75) return "good";
  if (score >= 50) return "warning";
  return "critical";
}

export function toneForResponseTime(hours: number): ScoreTone {
  if (hours <= 6) return "good";
  if (hours <= 12) return "warning";
  return "critical";
}

export function toneForRate(rate: number): ScoreTone {
  if (rate >= 0.9) return "good";
  if (rate >= 0.7) return "warning";
  return "critical";
}

export function toneForRisk(risk: RiskLevel): ScoreTone {
  if (risk === "Low") return "good";
  if (risk === "Medium") return "warning";
  return "critical";
}
