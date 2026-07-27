import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { vendorFormSchema, type VendorFormSchema } from "@/utils/validators";
import { VENDOR_CATEGORIES } from "@/constants/vendorStatus";
import {
  ACCEPTED_DOCUMENT_FILE_TYPES,
  CERTIFICATIONS,
  DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  PAYMENT_TERMS,
} from "@/constants/vendorForm";
import { FormSection } from "@/components/forms/FormSection";
import { TextField } from "@/components/forms/TextField";
import { SelectField } from "@/components/forms/SelectField";
import { PhoneField } from "@/components/forms/PhoneField";
import { RepeatableFieldArray } from "@/components/forms/RepeatableFieldArray";
import { TagInput } from "@/components/forms/TagInput";
import { FileUploadField } from "@/components/forms/FileUploadField";
import { Skeleton } from "@/components/ui/Skeleton";
import { useVendor, useCreateVendor, useUpdateVendor } from "@/hooks/useVendors";
import { useVendorContacts } from "@/hooks/useVendorDetails";

const DEFAULT_VALUES: VendorFormSchema = {
  name: "",
  category: "",
  gstNumber: "",
  panNumber: "",
  address: { line1: "", line2: "", city: "", state: "", country: "India", pincode: "" },
  contacts: [{ name: "", email: "", phone: "", isPrimary: true }],
  bankDetails: { accountHolderName: "", accountNumber: "", ifscCode: "", bankName: "", branch: "" },
  paymentTerms: "",
  certifications: [],
  documents: [],
};

export function VendorFormPage() {
  const { vendorId } = useParams<{ vendorId?: string }>();
  const isEditMode = Boolean(vendorId);
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: existingVendor, isLoading: vendorLoading } = useVendor(vendorId);
  const { data: existingContacts } = useVendorContacts(vendorId ?? "");
  const createVendorMutation = useCreateVendor();
  const updateVendorMutation = useUpdateVendor(vendorId ?? "");

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<VendorFormSchema>({
    resolver: zodResolver(vendorFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const { fields: contactFields, append: appendContact, remove: removeContact } = useFieldArray({
    control,
    name: "contacts",
  });

  useEffect(() => {
    if (isEditMode && existingVendor && existingContacts) {
      reset({
        name: existingVendor.name,
        category: existingVendor.category,
        gstNumber: existingVendor.gstNumber,
        panNumber: existingVendor.panNumber,
        address: {
          line1: existingVendor.addressLine1 ?? "",
          line2: existingVendor.addressLine2 ?? "",
          city: existingVendor.city,
          state: existingVendor.state,
          country: existingVendor.country,
          pincode: existingVendor.pincode ?? "",
        },
        contacts: existingContacts.length
          ? existingContacts.map((c) => ({
              name: c.name,
              email: c.email,
              phone: c.phone,
              isPrimary: c.isPrimary,
            }))
          : DEFAULT_VALUES.contacts,
        bankDetails: existingVendor.bankDetails,
        paymentTerms: existingVendor.paymentTerms,
        certifications: existingVendor.certifications,
        documents: [],
      });
    }
  }, [isEditMode, existingVendor, existingContacts, reset]);

  // Warn on navigate-away with unsaved changes.
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (isDirty) {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const certifications = watch("certifications");
  const documents = watch("documents");

  async function onSubmit(values: VendorFormSchema) {
    setSubmitError(null);
    try {
      if (isEditMode && vendorId) {
        await updateVendorMutation.mutateAsync(values);
        navigate(`/vendors/${vendorId}/overview`);
      } else {
        const created = await createVendorMutation.mutateAsync(values);
        navigate(`/vendors/${created.id}/overview`);
      }
    } catch {
      setSubmitError("Something went wrong saving this vendor. Your entries are preserved — please try again.");
    }
  }

  if (isEditMode && vendorLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-3 flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          {isEditMode ? "Edit Vendor" : "Create Vendor"}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          {isEditMode
            ? "Update this vendor's details."
            : "New vendors enter the approval queue as Pending until reviewed."}
        </p>
      </div>

      {submitError && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {submitError}
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          Please fix the highlighted fields below before submitting.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <FormSection title="Basic Info">
          <TextField label="Vendor Name" registration={register("name")} error={errors.name?.message} fullWidth />
          <SelectField
            label="Vendor Category"
            options={VENDOR_CATEGORIES}
            registration={register("category")}
            error={errors.category?.message}
          />
          <TextField
            label="GST Number"
            placeholder="27ABCDE1234F1Z5"
            registration={register("gstNumber")}
            error={errors.gstNumber?.message}
          />
          <TextField
            label="PAN Number"
            placeholder="ABCDE1234F"
            registration={register("panNumber")}
            error={errors.panNumber?.message}
          />
        </FormSection>

        <FormSection title="Address">
          <TextField label="Address Line 1" registration={register("address.line1")} error={errors.address?.line1?.message} fullWidth />
          <TextField label="Address Line 2 (optional)" registration={register("address.line2")} fullWidth />
          <TextField label="City" registration={register("address.city")} error={errors.address?.city?.message} />
          <TextField label="State" registration={register("address.state")} error={errors.address?.state?.message} />
          <TextField label="Country" registration={register("address.country")} error={errors.address?.country?.message} />
          <TextField label="Pincode" registration={register("address.pincode")} error={errors.address?.pincode?.message} />
        </FormSection>

        <FormSection title="Contact Details">
          <RepeatableFieldArray
            label="Contacts"
            fields={contactFields}
            minItems={1}
            addLabel="Add contact"
            onAdd={() => appendContact({ name: "", email: "", phone: "", isPrimary: false })}
            onRemove={(index) => removeContact(index)}
            renderRow={(_field, index) => (
              <>
                <TextField
                  label="Name"
                  registration={register(`contacts.${index}.name` as const)}
                  error={errors.contacts?.[index]?.name?.message}
                />
                <TextField
                  label="Email"
                  type="email"
                  registration={register(`contacts.${index}.email` as const)}
                  error={errors.contacts?.[index]?.email?.message}
                />
                <PhoneField
                  label="Phone"
                  registration={register(`contacts.${index}.phone` as const)}
                  error={errors.contacts?.[index]?.phone?.message}
                />
                <label className="flex items-center gap-2 pt-6 text-sm text-neutral-600">
                  <input type="checkbox" {...register(`contacts.${index}.isPrimary` as const)} />
                  Primary contact
                </label>
              </>
            )}
          />
          {errors.contacts?.message && (
            <span className="text-xs text-danger-600 lg:col-span-2">{errors.contacts.message}</span>
          )}
          {errors.contacts?.root?.message && (
            <span className="text-xs text-danger-600 lg:col-span-2">{errors.contacts.root.message}</span>
          )}
        </FormSection>

        <FormSection title="Bank Details">
          <TextField
            label="Account Holder Name"
            registration={register("bankDetails.accountHolderName")}
            error={errors.bankDetails?.accountHolderName?.message}
            fullWidth
          />
          <TextField
            label="Account Number"
            registration={register("bankDetails.accountNumber")}
            error={errors.bankDetails?.accountNumber?.message}
          />
          <TextField
            label="IFSC Code"
            placeholder="HDFC0001234"
            registration={register("bankDetails.ifscCode")}
            error={errors.bankDetails?.ifscCode?.message}
          />
          <TextField
            label="Bank Name"
            registration={register("bankDetails.bankName")}
            error={errors.bankDetails?.bankName?.message}
          />
          <TextField
            label="Branch"
            registration={register("bankDetails.branch")}
            error={errors.bankDetails?.branch?.message}
          />
        </FormSection>

        <FormSection title="Payment Terms">
          <SelectField
            label="Payment Terms"
            options={PAYMENT_TERMS}
            registration={register("paymentTerms")}
            error={errors.paymentTerms?.message}
          />
        </FormSection>

        <FormSection title="Certifications">
          <TagInput
            label="Certifications"
            value={certifications}
            onChange={(next) => setValue("certifications", next, { shouldDirty: true })}
            suggestions={CERTIFICATIONS}
            fullWidth
          />
        </FormSection>

        <FormSection title="Documents Upload" description="GST Certificate and PAN Card are required.">
          <FileUploadField
            label="Upload documents"
            value={documents}
            onChange={(next) => setValue("documents", next, { shouldValidate: true, shouldDirty: true })}
            documentTypeOptions={DOCUMENT_TYPES}
            acceptedFileTypes={ACCEPTED_DOCUMENT_FILE_TYPES}
            maxSizeBytes={MAX_DOCUMENT_SIZE_BYTES}
            error={errors.documents?.message}
          />
        </FormSection>

        <div className="flex items-center justify-end gap-3 pb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Saving…" : isEditMode ? "Save Changes" : "Create Vendor"}
          </button>
        </div>
      </form>
    </div>
  );
}
