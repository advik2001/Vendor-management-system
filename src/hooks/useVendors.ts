import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { VendorFormValues } from "@/types/vendorForm";
import type { VendorTableParams } from "@/types/vendorTable";
import {
  createVendor,
  getVendorById,
  getVendors,
  updateVendor,
} from "@/api/handlers/vendors.api";
import { useNotificationStore } from "@/store/notificationStore";

export function useVendorsList(params: VendorTableParams) {
  return useQuery({
    queryKey: ["vendors", "list", params],
    queryFn: () => getVendors(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useVendor(id: string | undefined) {
  return useQuery({
    queryKey: ["vendors", "detail", id],
    queryFn: () => getVendorById(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VendorFormValues) => createVendor(payload),
    onSuccess: (vendor) => {
      queryClient.invalidateQueries({ queryKey: ["vendors", "list"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });

      // New vendors start life as Pending, so the approval queue immediately
      // has an "Approval Pending" notification for them without waiting for
      // a full notification re-hydrate.
      useNotificationStore.getState().addNotification({
        id: `notif-approval-${vendor.id}`,
        type: "ApprovalPending",
        severity: "info",
        vendorId: vendor.id,
        vendorName: vendor.name,
        message: `${vendor.name} is awaiting approval`,
        createdAt: vendor.createdAt,
        read: false,
        linkTo: "/approvals",
      });
    },
  });
}

export function useUpdateVendor(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VendorFormValues) => updateVendor(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors", "detail", id] });
      queryClient.invalidateQueries({ queryKey: ["vendors", "list"] });
    },
  });
}
