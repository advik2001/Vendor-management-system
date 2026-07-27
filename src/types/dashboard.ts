export interface DashboardSummary {
  totalVendors: number;
  activeVendors: number;
  blacklistedVendors: number;
  pendingApprovals: number;
  averageRating: number;
  activePurchaseOrders: number;
}

export interface TrendPoint {
  month: string;
  value: number;
}

export interface PerformanceTrendPoint {
  month: string;
  avgRating: number;
  onTimeDeliveryPct: number;
}

export interface CategoryDistribution {
  category: string;
  count: number;
}

export interface RatingBucket {
  bucket: string;
  count: number;
}
