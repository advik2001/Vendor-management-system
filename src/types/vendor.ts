export type VendorStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "On Hold"
  | "Blacklisted";

export interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branch: string;
}

export interface Vendor {
  id: string;
  vendorCode: string;
  name: string;
  category: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  addressLine1?: string;
  addressLine2?: string;
  pincode?: string;
  rating: number;
  status: VendorStatus;
  gstNumber: string;
  panNumber: string;
  bankDetails: BankDetails;
  paymentTerms: string;
  certifications: string[];
  lastTransactionDate: string;
  totalPurchaseValue: number;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  category: string;
  date: string;
  deliveryDate: string;
  amount: number;
  status: "Open" | "In Progress" | "Delivered" | "Cancelled";
}
