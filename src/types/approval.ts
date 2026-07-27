export interface ApprovalComment {
  id: string;
  vendorId: string;
  author: string;
  message: string;
  createdAt: string;
}

export type ApprovalActionType = "Approve" | "Reject" | "RequestChanges";

export interface ApprovalAction {
  vendorId: string;
  action: ApprovalActionType;
  comment?: string;
}
