export interface Contact {
  id: string;
  name: string;
  designation: string;
  email: string;
  phone: string;
  isPrimary: boolean;
}

export type DocumentStatus = "Valid" | "Expiring" | "Expired";

export interface DocumentRecord {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  expiresAt?: string;
  status: DocumentStatus;
}

export type PaymentStatus = "Paid" | "Pending" | "Overdue";

export interface Payment {
  id: string;
  reference: string;
  date: string;
  amount: number;
  status: PaymentStatus;
  method: string;
}

export interface Project {
  id: string;
  name: string;
  status: string;
  startDate: string;
  endDate?: string;
  value: number;
}

export type IssueSeverity = "Low" | "Medium" | "High";
export type IssueStatus = "Open" | "Resolved";

export interface Issue {
  id: string;
  title: string;
  raisedAt: string;
  severity: IssueSeverity;
  status: IssueStatus;
}

export type TimelineEventType = "status_change" | "comment" | "document" | "issue";

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  actor: string;
  timestamp: string;
  description: string;
}
