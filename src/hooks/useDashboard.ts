import { useQuery } from "@tanstack/react-query";
import {
  getCategoryDistribution,
  getDashboardSummary,
  getMonthlyPurchaseValue,
  getPerformanceTrend,
  getRatingDistribution,
} from "@/api/handlers/dashboard.api";

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: getDashboardSummary,
  });
}

export function usePerformanceTrend() {
  return useQuery({
    queryKey: ["dashboard", "performanceTrend"],
    queryFn: getPerformanceTrend,
  });
}

export function useMonthlyPurchaseValue() {
  return useQuery({
    queryKey: ["dashboard", "monthlyPurchaseValue"],
    queryFn: getMonthlyPurchaseValue,
  });
}

export function useCategoryDistribution() {
  return useQuery({
    queryKey: ["dashboard", "categoryDistribution"],
    queryFn: getCategoryDistribution,
  });
}

export function useRatingDistribution() {
  return useQuery({
    queryKey: ["dashboard", "ratingDistribution"],
    queryFn: getRatingDistribution,
  });
}
