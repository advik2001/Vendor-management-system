import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import type { ApprovalActionType } from "@/types/approval";
import { useAuth } from "@/context/AuthContext";
import { useVendor } from "@/hooks/useVendors";
import { useVendorTimeline } from "@/hooks/useVendorDetails";
import { useSubmitApprovalAction } from "@/hooks/useApprovals";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RatingBadge } from "@/components/common/RatingBadge";
import { Timeline } from "@/components/common/Timeline";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface ApprovalDrawerProps {
  vendorId: string;
  onClose: () => void;
  onNext: () => void;
}

export function ApprovalDrawer({ vendorId, onClose, onNext }: ApprovalDrawerProps) {
  const { role } = useAuth();
  const { data: vendor, isLoading } = useVendor(vendorId);
  const { data: timeline, isLoading: timelineLoading } = useVendorTimeline(vendorId);
  const submitAction = useSubmitApprovalAction();

  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<Extract<ApprovalActionType, "Approve" | "Reject"> | null>(
    null,
  );

  const canAct = role === "Approver";

  function runAction(action: ApprovalActionType) {
    submitAction.mutate(
      { vendorId, action, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          setComment("");
          onNext();
        },
      },
    );
  }

  function handleApproveClick() {
    setConfirmAction("Approve");
  }

  function handleRejectClick() {
    if (!comment.trim()) {
      setCommentError("A comment is required to reject a vendor.");
      return;
    }
    setCommentError(null);
    setConfirmAction("Reject");
  }

  function handleRequestChangesClick() {
    if (!comment.trim()) {
      setCommentError("A comment is required to request changes.");
      return;
    }
    setCommentError(null);
    runAction("RequestChanges");
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="fixed inset-0 bg-neutral-900/40" onClick={onClose} aria-hidden="true" />
        {/* Full-screen at tablet width and below per the responsive plan —
            a side panel only from laptop (lg: ≥1024px) up. */}
        <aside className="relative flex h-full w-full flex-col bg-white shadow-xl lg:w-120">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-neutral-900">Review Vendor</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onNext}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-100"
              >
                Skip to next
                <ArrowRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {isLoading || !vendor ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-neutral-900">{vendor.name}</h3>
                  <StatusBadge status={vendor.status} />
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm text-neutral-500">
                  <span>{vendor.vendorCode}</span>
                  <span>·</span>
                  <span>{vendor.category}</span>
                  <span>·</span>
                  <RatingBadge rating={vendor.rating} />
                </div>
                <Link
                  to={`/vendors/${vendor.id}/overview`}
                  className="mt-2 inline-block text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline"
                >
                  View full profile →
                </Link>

                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-neutral-700">Approval Timeline</h4>
                  <div className="mt-3">
                    {timelineLoading ? (
                      <Skeleton className="h-32 w-full" />
                    ) : (
                      <Timeline events={timeline ?? []} />
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <label htmlFor="approval-comment" className="text-sm font-medium text-neutral-700">
                    Comment
                  </label>
                  <textarea
                    id="approval-comment"
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      setCommentError(null);
                    }}
                    rows={3}
                    placeholder="Required for Reject / Request Changes, optional for Approve"
                    className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  />
                  {commentError && <p className="mt-1 text-xs text-danger-600">{commentError}</p>}
                </div>
              </>
            )}
          </div>

          <div className="border-t border-neutral-100 px-5 py-4">
            {!canAct ? (
              <p className="text-sm text-neutral-500">
                Your current role (<span className="font-medium">{role}</span>) can view this vendor but
                cannot take approval actions. Switch to <span className="font-medium">Approver</span> to
                enable them.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleApproveClick}
                  disabled={submitAction.isPending}
                  className="flex-1 rounded-lg bg-success-600 px-4 py-2 text-sm font-medium text-white hover:bg-success-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={handleRequestChangesClick}
                  disabled={submitAction.isPending}
                  className="flex-1 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Request Changes
                </button>
                <button
                  type="button"
                  onClick={handleRejectClick}
                  disabled={submitAction.isPending}
                  className="flex-1 rounded-lg bg-danger-600 px-4 py-2 text-sm font-medium text-white hover:bg-danger-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === "Approve" ? "Approve this vendor?" : "Reject this vendor?"}
        description={
          confirmAction === "Approve"
            ? `${vendor?.name ?? "This vendor"} will be marked Approved and become eligible for purchase orders.`
            : `${vendor?.name ?? "This vendor"} will be marked Rejected.`
        }
        confirmLabel={confirmAction === "Approve" ? "Approve" : "Reject"}
        tone={confirmAction === "Reject" ? "danger" : "default"}
        isConfirming={submitAction.isPending}
        onConfirm={() => {
          if (confirmAction) runAction(confirmAction);
          setConfirmAction(null);
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </>
  );
}
