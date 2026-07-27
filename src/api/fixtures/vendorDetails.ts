import type {
  Contact,
  DocumentRecord,
  DocumentStatus,
  Issue,
  IssueSeverity,
  IssueStatus,
  Payment,
  PaymentStatus,
  Project,
  TimelineEvent,
} from "@/types/vendorDetails";
import { DOCUMENT_TYPES } from "@/constants/vendorForm";
import { VENDORS } from "./vendors";
import { createSeededRandom, pick, randomInt } from "./seededRandom";

const rng = createSeededRandom(20260404);

const CONTACT_DESIGNATIONS = [
  "Procurement Manager", "Accounts Lead", "Operations Head", "Sales Executive",
  "Relationship Manager", "Finance Controller",
];

const PAYMENT_METHODS = ["Bank Transfer", "UPI", "Cheque", "NEFT", "RTGS"];

const PROJECT_NAME_STEMS = [
  "Supply Chain Upgrade", "Warehouse Expansion", "Annual Rate Contract",
  "Q1 Procurement Drive", "Facility Retrofit", "Bulk Order Program",
  "Vendor Onboarding Pilot", "Quality Audit Initiative",
];

const PROJECT_STATUSES = ["Ongoing", "Completed", "On Hold"];

const ISSUE_TITLES = [
  "Late delivery of shipment", "Quality below specification",
  "Invoice amount mismatch", "Packaging damage reported",
  "Communication delay on order status", "Incorrect item shipped",
  "Missing compliance documentation", "Delayed response to RFQ",
];

function pad(num: number, size: number): string {
  return String(num).padStart(size, "0");
}

function isoDaysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function documentStatusFor(expiresAt: string | undefined): DocumentStatus {
  if (!expiresAt) return "Valid";
  const daysUntilExpiry = (new Date(expiresAt).getTime() - Date.now()) / 86_400_000;
  if (daysUntilExpiry < 0) return "Expired";
  if (daysUntilExpiry < 30) return "Expiring";
  return "Valid";
}

const CONTACTS_BY_VENDOR = new Map<string, Contact[]>();
const DOCUMENTS_BY_VENDOR = new Map<string, DocumentRecord[]>();
const PAYMENTS_BY_VENDOR = new Map<string, Payment[]>();
const PROJECTS_BY_VENDOR = new Map<string, Project[]>();
const ISSUES_BY_VENDOR = new Map<string, Issue[]>();
const TIMELINE_BY_VENDOR = new Map<string, TimelineEvent[]>();

let contactCounter = 1;
let documentCounter = 1;
let paymentCounter = 1;
let projectCounter = 1;
let issueCounter = 1;

for (const vendor of VENDORS) {
  // Every related record (documents, payments, projects, issues) must be
  // dated on or after the vendor's own creation date — cap all "days ago"
  // draws below at the vendor's actual tenure so the audit timeline never
  // shows activity predating the vendor record itself.
  const vendorAgeDays = Math.max(
    1,
    Math.round((Date.now() - new Date(vendor.createdAt).getTime()) / 86_400_000),
  );

  // --- Contacts: the directory's single contactPerson, plus 0-2 more ---
  const [firstName, ...rest] = vendor.contactPerson.split(" ");
  const lastName = rest.join(" ");
  const contacts: Contact[] = [
    {
      id: `con-${pad(contactCounter++, 4)}`,
      name: vendor.contactPerson,
      designation: pick(rng, CONTACT_DESIGNATIONS),
      email: vendor.email,
      phone: vendor.phone,
      isPrimary: true,
    },
  ];
  const extraContactCount = randomInt(rng, 0, 2);
  for (let i = 0; i < extraContactCount; i++) {
    contacts.push({
      id: `con-${pad(contactCounter++, 4)}`,
      name: `${firstName} Associate ${i + 1}`,
      designation: pick(rng, CONTACT_DESIGNATIONS),
      email: `associate${i + 1}.${lastName.toLowerCase().replace(/\s+/g, "")}@${vendor.email.split("@")[1]}`,
      phone: `+91 ${randomInt(rng, 70000, 99999)}${randomInt(rng, 10000, 99999)}`,
      isPrimary: false,
    });
  }
  CONTACTS_BY_VENDOR.set(vendor.id, contacts);

  // --- Documents: GST + PAN always present, plus certifications/other ---
  const documents: DocumentRecord[] = [
    {
      id: `doc-${pad(documentCounter++, 4)}`,
      name: `${vendor.vendorCode}-GST-Certificate.pdf`,
      type: "GST Certificate",
      uploadedAt: vendor.createdAt,
      expiresAt: undefined,
      status: "Valid",
    },
    {
      id: `doc-${pad(documentCounter++, 4)}`,
      name: `${vendor.vendorCode}-PAN-Card.pdf`,
      type: "PAN Card",
      uploadedAt: vendor.createdAt,
      expiresAt: undefined,
      status: "Valid",
    },
  ];
  const extraDocCount = randomInt(rng, 1, 3);
  for (let i = 0; i < extraDocCount; i++) {
    const type = pick(rng, DOCUMENT_TYPES.filter((t) => t !== "GST Certificate" && t !== "PAN Card"));
    const hasExpiry = rng() < 0.6;
    const expiresAt = hasExpiry ? isoDaysFromNow(randomInt(rng, -60, 200)) : undefined;
    documents.push({
      id: `doc-${pad(documentCounter++, 4)}`,
      name: `${vendor.vendorCode}-${type.replace(/\s+/g, "-")}-${i + 1}.pdf`,
      type,
      uploadedAt: isoDaysFromNow(-randomInt(rng, 1, Math.min(500, vendorAgeDays))),
      expiresAt,
      status: documentStatusFor(expiresAt),
    });
  }
  DOCUMENTS_BY_VENDOR.set(vendor.id, documents);

  // --- Payments: 3-8 records, weighted mostly Paid ---
  const paymentCount = randomInt(rng, 3, 8);
  const payments: Payment[] = [];
  for (let i = 0; i < paymentCount; i++) {
    const statusPool: PaymentStatus[] = ["Paid", "Paid", "Paid", "Paid", "Pending", "Overdue"];
    payments.push({
      id: `pay-${pad(paymentCounter++, 5)}`,
      reference: `INV-${new Date().getFullYear()}-${pad(paymentCounter, 5)}`,
      date: isoDaysFromNow(-randomInt(rng, 1, Math.min(360, vendorAgeDays))),
      amount: randomInt(rng, 20_000, 1_500_000),
      status: pick(rng, statusPool),
      method: pick(rng, PAYMENT_METHODS),
    });
  }
  PAYMENTS_BY_VENDOR.set(vendor.id, payments);

  // --- Projects: 0-3 ---
  const projectCount = randomInt(rng, 0, 3);
  const projects: Project[] = [];
  for (let i = 0; i < projectCount; i++) {
    const status = pick(rng, PROJECT_STATUSES);
    const startDaysAgo = randomInt(rng, 1, Math.min(600, vendorAgeDays));
    const startDate = isoDaysFromNow(-startDaysAgo);
    // A "Completed" project must end after it started and no later than today.
    const endDaysAgo = Math.max(0, startDaysAgo - randomInt(rng, 1, Math.max(1, startDaysAgo)));
    projects.push({
      id: `proj-${pad(projectCounter++, 4)}`,
      name: `${pick(rng, PROJECT_NAME_STEMS)}`,
      status,
      startDate,
      endDate: status === "Completed" ? isoDaysFromNow(-endDaysAgo) : undefined,
      value: randomInt(rng, 100_000, 5_000_000),
    });
  }
  PROJECTS_BY_VENDOR.set(vendor.id, projects);

  // --- Issues: 0-4, weighted toward Resolved for older ones ---
  const issueCount =
    vendor.status === "Blacklisted"
      ? randomInt(rng, 2, 4)
      : vendor.status === "Rejected"
        ? randomInt(rng, 1, 3)
        : randomInt(rng, 0, 2);
  const issues: Issue[] = [];
  for (let i = 0; i < issueCount; i++) {
    const raisedDaysAgo = randomInt(rng, 1, Math.min(300, vendorAgeDays));
    const severityPool: IssueSeverity[] = ["Low", "Low", "Medium", "Medium", "High"];
    const statusPool: IssueStatus[] = raisedDaysAgo > 30 ? ["Resolved", "Resolved", "Open"] : ["Open", "Open", "Resolved"];
    issues.push({
      id: `iss-${pad(issueCounter++, 4)}`,
      title: pick(rng, ISSUE_TITLES),
      raisedAt: isoDaysFromNow(-raisedDaysAgo),
      severity: pick(rng, severityPool),
      status: pick(rng, statusPool),
    });
  }
  ISSUES_BY_VENDOR.set(vendor.id, issues);

  // --- Audit timeline: status change + document uploads + issue events + comments ---
  const events: TimelineEvent[] = [
    {
      id: `evt-${vendor.id}-created`,
      type: "status_change",
      actor: "System",
      timestamp: vendor.createdAt,
      description: "Vendor record created, status set to Pending",
    },
  ];
  if (vendor.status !== "Pending") {
    events.push({
      id: `evt-${vendor.id}-status`,
      type: "status_change",
      actor: "Approvals Team",
      timestamp: vendor.updatedAt,
      description: `Status changed to ${vendor.status}`,
    });
  }
  for (const doc of documents) {
    events.push({
      id: `evt-${doc.id}`,
      type: "document",
      actor: vendor.contactPerson,
      timestamp: doc.uploadedAt,
      description: `Uploaded document: ${doc.type}`,
    });
  }
  for (const issue of issues) {
    events.push({
      id: `evt-${issue.id}-raised`,
      type: "issue",
      actor: "Procurement Team",
      timestamp: issue.raisedAt,
      description: `Issue raised: ${issue.title}`,
    });
    if (issue.status === "Resolved") {
      const raisedDaysAgoForIssue = Math.round(
        (Date.now() - new Date(issue.raisedAt).getTime()) / 86_400_000,
      );
      const resolveDelta = randomInt(rng, 2, Math.max(2, Math.min(20, raisedDaysAgoForIssue)));
      const resolvedDaysAgo = Math.max(0, raisedDaysAgoForIssue - resolveDelta);
      events.push({
        id: `evt-${issue.id}-resolved`,
        type: "issue",
        actor: "Procurement Team",
        timestamp: isoDaysFromNow(-resolvedDaysAgo),
        description: `Issue resolved: ${issue.title}`,
      });
    }
  }
  if (rng() < 0.5) {
    events.push({
      id: `evt-${vendor.id}-comment`,
      type: "comment",
      actor: "Approvals Team",
      timestamp: isoDaysFromNow(-randomInt(rng, 1, 200)),
      description: "Reviewed vendor documentation, no outstanding concerns.",
    });
  }
  events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  TIMELINE_BY_VENDOR.set(vendor.id, events);
}

export function getContactsForVendor(vendorId: string): Contact[] {
  return CONTACTS_BY_VENDOR.get(vendorId) ?? [];
}

export function getDocumentsForVendor(vendorId: string): DocumentRecord[] {
  return DOCUMENTS_BY_VENDOR.get(vendorId) ?? [];
}

export function getPaymentsForVendor(vendorId: string): Payment[] {
  return PAYMENTS_BY_VENDOR.get(vendorId) ?? [];
}

export function getProjectsForVendor(vendorId: string): Project[] {
  return PROJECTS_BY_VENDOR.get(vendorId) ?? [];
}

export function getIssuesForVendor(vendorId: string): Issue[] {
  return ISSUES_BY_VENDOR.get(vendorId) ?? [];
}

export function getTimelineForVendor(vendorId: string): TimelineEvent[] {
  return TIMELINE_BY_VENDOR.get(vendorId) ?? [];
}

// --- Setters used by createVendor/updateVendor (Module 4) to seed a new
// vendor's related records, since the Maps above are private to this module. ---

export function setContactsForVendor(vendorId: string, contacts: Contact[]): void {
  CONTACTS_BY_VENDOR.set(vendorId, contacts);
}

export function setDocumentsForVendor(vendorId: string, documents: DocumentRecord[]): void {
  DOCUMENTS_BY_VENDOR.set(vendorId, documents);
}

export function addTimelineEvent(vendorId: string, event: TimelineEvent): void {
  TIMELINE_BY_VENDOR.set(vendorId, [...getTimelineForVendor(vendorId), event]);
}
