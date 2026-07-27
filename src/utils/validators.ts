import { z } from "zod";
import { REQUIRED_DOCUMENT_TYPES } from "@/constants/vendorForm";

export const GST_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}\d{4}[A-Z]{1}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const PHONE_REGEX = /^\+?[0-9][0-9\s-]{6,14}$/;

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().regex(PHONE_REGEX, "Enter a valid phone number"),
  isPrimary: z.boolean(),
});

export const addressSchema = z.object({
  line1: z.string().min(1, "Address line 1 is required"),
  line2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  pincode: z.string().regex(/^\d{4,10}$/, "Enter a valid pincode"),
});

export const bankDetailsSchema = z.object({
  accountHolderName: z.string().min(1, "Account holder name is required"),
  accountNumber: z.string().regex(/^\d{6,20}$/, "Enter a valid account number"),
  ifscCode: z.string().regex(IFSC_REGEX, "Enter a valid IFSC code (e.g. HDFC0001234)"),
  bankName: z.string().min(1, "Bank name is required"),
  branch: z.string().min(1, "Branch is required"),
});

export const documentSchema = z.object({
  id: z.string(),
  type: z.string().min(1, "Document type is required"),
  file: z.instanceof(File),
  previewUrl: z.string(),
});

export const vendorFormSchema = z.object({
  name: z.string().min(2, "Vendor name must be at least 2 characters").max(120),
  category: z.string().min(1, "Select a category"),
  gstNumber: z
    .string()
    .regex(GST_REGEX, "Enter a valid GSTIN (e.g. 27ABCDE1234F1Z5)"),
  panNumber: z.string().regex(PAN_REGEX, "Enter a valid PAN (e.g. ABCDE1234F)"),
  address: addressSchema,
  contacts: z
    .array(contactSchema)
    .min(1, "At least one contact is required")
    .refine((contacts) => contacts.some((c) => c.isPrimary), {
      message: "Mark exactly one contact as primary",
    }),
  bankDetails: bankDetailsSchema,
  paymentTerms: z.string().min(1, "Select payment terms"),
  certifications: z.array(z.string()),
  documents: z
    .array(documentSchema)
    .refine(
      (docs) => REQUIRED_DOCUMENT_TYPES.every((type) => docs.some((d) => d.type === type)),
      { message: "GST Certificate and PAN Card documents are required" },
    ),
});

export type VendorFormSchema = z.infer<typeof vendorFormSchema>;
