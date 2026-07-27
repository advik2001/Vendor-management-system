import { useQuery } from "@tanstack/react-query";
import {
  getVendorContacts,
  getVendorDocuments,
  getVendorIssues,
  getVendorPayments,
  getVendorProjects,
  getVendorPurchaseHistory,
  getVendorTimeline,
  type PurchaseHistoryParams,
} from "@/api/handlers/vendorDetails.api";

export function useVendorContacts(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "contacts"],
    queryFn: () => getVendorContacts(vendorId),
  });
}

export function useVendorDocuments(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "documents"],
    queryFn: () => getVendorDocuments(vendorId),
  });
}

export function useVendorPayments(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "payments"],
    queryFn: () => getVendorPayments(vendorId),
  });
}

export function useVendorProjects(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "projects"],
    queryFn: () => getVendorProjects(vendorId),
  });
}

export function useVendorIssues(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "issues"],
    queryFn: () => getVendorIssues(vendorId),
  });
}

export function useVendorTimeline(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "timeline"],
    queryFn: () => getVendorTimeline(vendorId),
  });
}

export function useVendorPurchaseHistory(vendorId: string, params: PurchaseHistoryParams) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "purchaseHistory", params],
    queryFn: () => getVendorPurchaseHistory(vendorId, params),
    placeholderData: (previousData) => previousData,
  });
}
