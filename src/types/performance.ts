export type RiskLevel = "Low" | "Medium" | "High";

export interface PerformanceScores {
  vendorId: string;
  qualityScore: number; // 0-100
  deliveryScore: number; // 0-100
  avgResponseTimeHours: number;
  onTimePaymentRate: number; // 0-1
  overduePaymentCount: number;
  riskScore: RiskLevel;
  rating: number; // 0-5
}

export interface PerformanceTrendSeries {
  month: string;
  qualityScore: number;
  deliveryScore: number;
  rating: number;
}
