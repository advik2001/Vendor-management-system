import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApprovalAction } from "@/types/approval";
import {
  getPendingApprovals,
  submitApprovalAction,
  type ApprovalQueueParams,
} from "@/api/handlers/approvals.api";
import { useNotificationStore } from "@/store/notificationStore";
import { useToastStore } from "@/store/toastStore";

export function useApprovalQueue(params: ApprovalQueueParams) {
  return useQuery({
    queryKey: ["approvals", "queue", params],
    queryFn: () => getPendingApprovals(params),
    placeholderData: (previousData) => previousData,
  });
}

const TOAST_COPY: Record<ApprovalAction["action"], { title: string; tone: "success" | "error" | "info" }> = {
  Approve: { title: "Vendor approved", tone: "success" },
  Reject: { title: "Vendor rejected", tone: "error" },
  RequestChanges: { title: "Changes requested", tone: "info" },
};

export function useSubmitApprovalAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ApprovalAction) => submitApprovalAction(payload),
    onSuccess: (vendor, payload) => {
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });

      const copy = TOAST_COPY[payload.action];
      useToastStore.getState().pushToast({
        title: copy.title,
        description: vendor.name,
        tone: copy.tone,
      });

      // The vendor is no longer Pending after any action, so its "Approval
      // Pending" notification (if one exists) is now stale — drop it rather
      // than waiting for a full re-hydrate to notice.
      useNotificationStore.getState().removeNotification(`notif-approval-${vendor.id}`);
    },
  });
}
