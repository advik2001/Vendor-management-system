# Module 4 — Create Vendor

Depends on: `Vendor` type (Module 2), shared Zod validators (`utils/validators.ts`).
Produces: the reusable `components/forms/` field set, reused if an "Edit Vendor" flow is added
from Module 3's header actions.

## 1. Route & page

- Route: `/vendors/new` (and, reusing the same component, `/vendors/:vendorId/edit`).
- File: `src/pages/vendor-form/VendorFormPage.tsx`, built as a multi-section single-page form
  (not a wizard) since all fields are required at creation time per the brief — sections are
  visually grouped and independently validated, but submitted as one payload. A stepper/wizard
  is a reasonable alternative if the form feels too long; flag preference before building.

## 2. Form sections & fields

| Section | Fields |
|---|---|
| Basic Info | Vendor Name, Vendor Category (select), GST Number, PAN Number |
| Address | Address line 1/2, City, State, Country, Pincode |
| Contact Details | Contact Person, Email, Phone (repeatable — supports multiple contacts, feeding Module 3's Contacts tab) |
| Bank Details | Account Holder Name, Account Number, IFSC/SWIFT, Bank Name, Branch |
| Payment Terms | Select (e.g. Net 15/30/45/60, Advance, Milestone-based) |
| Certifications | Multi-select or tag input (e.g. ISO 9001, ISO 14001) with "Add custom" option |
| Documents Upload | Multi-file upload (GST certificate, PAN card, cancelled cheque, certifications) — mocked upload (stores file metadata + object URL client-side, no real storage backend) |

## 3. Validation (Zod, `utils/validators.ts`)

- Vendor Name: required, 2–120 chars.
- GST Number: required, matches Indian GSTIN pattern (`/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/`).
- PAN Number: required, matches PAN pattern (`/^[A-Z]{5}\d{4}[A-Z]{1}$/`).
- Category: required, one of a fixed enum list.
- Address: line1, city, state, country, pincode all required; pincode numeric length check.
- Contact: at least one contact with valid email + phone format; email via Zod `.email()`.
- Bank Details: account number numeric, IFSC pattern (`/^[A-Z]{4}0[A-Z0-9]{6}$/`), all fields
  required if any bank field is filled (cross-field validation).
- Payment Terms: required select.
- Certifications: optional, but if "custom" is chosen a label is required.
- Documents: at least GST certificate and PAN card required; file type restricted
  (PDF/JPG/PNG), size-limited (e.g. 5MB), with inline per-file error messages.
- All validation surfaced inline per-field on blur + on submit attempt; a summary banner lists
  outstanding errors and scrolls to the first invalid field on submit.

## 4. Reusable form components (`components/forms/`)

- `FormSection.tsx` — titled fieldset wrapper with consistent spacing.
- `TextField.tsx`, `SelectField.tsx`, `PhoneField.tsx` — RHF-connected wrappers around
  shadcn/ui inputs with built-in label/error rendering.
- `RepeatableFieldArray.tsx` — generic add/remove row component, used for multiple Contacts.
- `TagInput.tsx` — for Certifications.
- `FileUploadField.tsx` — drag-and-drop + click-to-browse, preview list with remove, progress
  bar (simulated), per-file validation errors.

## 5. Submission flow

- On submit: client-side Zod validation → `createVendor(payload)` mock API call → optimistic
  navigation to the new vendor's detail page (`/vendors/:newId/overview`) with a success toast.
- On mock API failure (simulated random failure per general plan §5): inline error banner,
  form data preserved, retry without re-entering fields.
- Draft safety: warn on navigate-away with unsaved changes (`beforeunload` + in-app route guard).
- New vendor defaults to `status: "Pending"`, feeding directly into Module 6's approval queue.

## 6. Types introduced

```ts
// src/types/vendorForm.ts — derived via z.infer from the Zod schema, not hand-duplicated
interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branch: string;
}
interface VendorFormPayload {
  name: string;
  category: string;
  gstNumber: string;
  panNumber: string;
  address: { line1: string; line2?: string; city: string; state: string; country: string; pincode: string };
  contacts: Array<{ name: string; email: string; phone: string; isPrimary: boolean }>;
  bankDetails: BankDetails;
  paymentTerms: string;
  certifications: string[];
  documents: Array<{ file: File; type: string }>;
}
```

## 7. Mock API additions

- `createVendor(payload: VendorFormPayload): Promise<Vendor>`
- `updateVendor(id, payload: VendorFormPayload): Promise<Vendor>` (edit mode reuse)
- `uploadDocument(file: File): Promise<{ url: string; name: string }>` (mocked, returns an
  object URL — used by `FileUploadField` for preview before final form submit)

## 8. Acceptance criteria

- [ ] All listed fields present and grouped into clear sections.
- [ ] Field-level validation matches the rules above, with clear inline error messages.
- [ ] Repeatable contact rows can be added/removed, with at least one required.
- [ ] File upload supports multiple files, shows previews, enforces type/size limits.
- [ ] Submitting a valid form creates a vendor with `status: Pending` and navigates to its
      detail page.
- [ ] Submitting an invalid form blocks submission and focuses the first error.
- [ ] Form components are generic enough to be reused for an Edit Vendor flow without
      modification (props-driven, not create-specific).
- [ ] Responsive at tablet width (fields stack to single column below a breakpoint).
