export const PAYMENT_TERMS = [
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
  "Advance",
  "Milestone-based",
] as const;

export const CERTIFICATIONS = [
  "ISO 9001",
  "ISO 14001",
  "ISO 45001",
  "CE Certified",
  "GMP Certified",
  "OHSAS 18001",
] as const;

export const DOCUMENT_TYPES = [
  "GST Certificate",
  "PAN Card",
  "Cancelled Cheque",
  "Certification",
  "Other",
] as const;

export const REQUIRED_DOCUMENT_TYPES = ["GST Certificate", "PAN Card"] as const;

export const ACCEPTED_DOCUMENT_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
