export interface VendorFormContact {
  name: string;
  email: string;
  phone: string;
  isPrimary: boolean;
}

export interface VendorFormAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface VendorFormBankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branch: string;
}

export interface VendorFormDocument {
  id: string;
  type: string;
  file: File;
  previewUrl: string;
}

export interface VendorFormValues {
  name: string;
  category: string;
  gstNumber: string;
  panNumber: string;
  address: VendorFormAddress;
  contacts: VendorFormContact[];
  bankDetails: VendorFormBankDetails;
  paymentTerms: string;
  certifications: string[];
  documents: VendorFormDocument[];
}
