import type { Vendor } from "@/types/vendor";
import type { VendorTableParams, VendorTableResult } from "@/types/vendorTable";
import type { VendorFormValues } from "@/types/vendorForm";
import {
  addTimelineEvent,
  addVendor,
  buildDefaultPerformance,
  db,
  getDocumentsForVendor,
  networkDelay,
  setContactsForVendor,
  setDocumentsForVendor,
  setPerformanceForVendor,
  updateVendorRecord,
} from "@/api/db";

function pad(num: number, size: number): string {
  return String(num).padStart(size, "0");
}

export async function getVendors(params: VendorTableParams): Promise<VendorTableResult> {
  await networkDelay();

  let results = [...db.vendors];

  if (params.search) {
    const q = params.search.trim().toLowerCase();
    results = results.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.vendorCode.toLowerCase().includes(q) ||
        v.contactPerson.toLowerCase().includes(q),
    );
  }
  if (params.category?.length) {
    results = results.filter((v) => params.category!.includes(v.category));
  }
  if (params.city?.length) {
    results = results.filter((v) => params.city!.includes(v.city));
  }
  if (params.status?.length) {
    results = results.filter((v) => params.status!.includes(v.status));
  }
  if (params.ratingMin != null) {
    results = results.filter((v) => v.rating >= params.ratingMin!);
  }
  if (params.ratingMax != null) {
    results = results.filter((v) => v.rating <= params.ratingMax!);
  }

  if (params.sortBy) {
    const key = params.sortBy;
    const dir = params.sortDir === "desc" ? -1 : 1;
    results.sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }

  const total = results.length;
  const start = (params.page - 1) * params.pageSize;
  const data = results.slice(start, start + params.pageSize);

  return { data, total };
}

export async function getVendorById(id: string): Promise<Vendor | undefined> {
  await networkDelay();
  return db.vendors.find((v) => v.id === id);
}

export async function createVendor(payload: VendorFormValues): Promise<Vendor> {
  await networkDelay();

  const nextIndex = db.vendors.length + 1;
  const id = `vnd-new-${pad(nextIndex, 4)}-${Date.now().toString(36)}`;
  const vendorCode = `VEN-${pad(nextIndex, 4)}`;
  const now = new Date().toISOString();
  const primaryContact = payload.contacts.find((c) => c.isPrimary) ?? payload.contacts[0];

  const vendor: Vendor = {
    id,
    vendorCode,
    name: payload.name,
    category: payload.category,
    contactPerson: primaryContact.name,
    email: primaryContact.email,
    phone: primaryContact.phone,
    city: payload.address.city,
    state: payload.address.state,
    country: payload.address.country,
    addressLine1: payload.address.line1,
    addressLine2: payload.address.line2,
    pincode: payload.address.pincode,
    rating: 0,
    status: "Pending",
    gstNumber: payload.gstNumber,
    panNumber: payload.panNumber,
    bankDetails: payload.bankDetails,
    paymentTerms: payload.paymentTerms,
    certifications: payload.certifications,
    lastTransactionDate: now,
    totalPurchaseValue: 0,
    createdAt: now,
    updatedAt: now,
  };

  addVendor(vendor);

  setContactsForVendor(
    id,
    payload.contacts.map((c, i) => ({
      id: `con-${id}-${i}`,
      name: c.name,
      designation: c.isPrimary ? "Primary Contact" : "Contact",
      email: c.email,
      phone: c.phone,
      isPrimary: c.isPrimary,
    })),
  );

  setDocumentsForVendor(
    id,
    payload.documents.map((d, i) => ({
      id: `doc-${id}-${i}`,
      name: d.file.name,
      type: d.type,
      uploadedAt: now,
      expiresAt: undefined,
      status: "Valid" as const,
    })),
  );

  setPerformanceForVendor(id, buildDefaultPerformance(id, 0));

  addTimelineEvent(id, {
    id: `evt-${id}-created`,
    type: "status_change",
    actor: "System",
    timestamp: now,
    description: "Vendor record created, status set to Pending",
  });

  return vendor;
}

export async function updateVendor(id: string, payload: VendorFormValues): Promise<Vendor> {
  await networkDelay();

  const primaryContact = payload.contacts.find((c) => c.isPrimary) ?? payload.contacts[0];
  const now = new Date().toISOString();

  const vendor = updateVendorRecord(id, {
    name: payload.name,
    category: payload.category,
    contactPerson: primaryContact.name,
    email: primaryContact.email,
    phone: primaryContact.phone,
    city: payload.address.city,
    state: payload.address.state,
    country: payload.address.country,
    addressLine1: payload.address.line1,
    addressLine2: payload.address.line2,
    pincode: payload.address.pincode,
    gstNumber: payload.gstNumber,
    panNumber: payload.panNumber,
    bankDetails: payload.bankDetails,
    paymentTerms: payload.paymentTerms,
    certifications: payload.certifications,
  });

  if (!vendor) {
    throw new Error(`Vendor ${id} not found`);
  }

  setContactsForVendor(
    id,
    payload.contacts.map((c, i) => ({
      id: `con-${id}-${i}`,
      name: c.name,
      designation: c.isPrimary ? "Primary Contact" : "Contact",
      email: c.email,
      phone: c.phone,
      isPrimary: c.isPrimary,
    })),
  );

  if (payload.documents.length > 0) {
    const newDocs = payload.documents.map((d, i) => ({
      id: `doc-${id}-edit-${Date.now()}-${i}`,
      name: d.file.name,
      type: d.type,
      uploadedAt: now,
      expiresAt: undefined,
      status: "Valid" as const,
    }));
    setDocumentsForVendor(id, [...getDocumentsForVendor(id), ...newDocs]);
  }

  addTimelineEvent(id, {
    id: `evt-${id}-updated-${Date.now()}`,
    type: "comment",
    actor: "System",
    timestamp: now,
    description: "Vendor details updated",
  });

  return vendor;
}

export async function uploadDocument(file: File): Promise<{ url: string; name: string }> {
  await networkDelay(200, 500);
  return { url: URL.createObjectURL(file), name: file.name };
}
