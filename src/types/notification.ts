export type NotificationType =
  | "ApprovalPending"
  | "DocumentExpiring"
  | "LowRating"
  | "DelayedDelivery"
  | "PaymentDue";

export type NotificationSeverity = "info" | "warning" | "critical";

export interface Notification {
  id: string;
  type: NotificationType;
  severity: NotificationSeverity;
  vendorId: string;
  vendorName: string;
  message: string;
  createdAt: string;
  read: boolean;
  linkTo: string;
}
