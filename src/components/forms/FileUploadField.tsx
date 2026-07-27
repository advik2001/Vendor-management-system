import { useRef, useState } from "react";
import { FileText, Upload, X } from "lucide-react";
import type { VendorFormDocument } from "@/types/vendorForm";
import { uploadDocument } from "@/api/handlers/vendors.api";
import { cn } from "@/utils/cn";

interface FileUploadFieldProps {
  label: string;
  value: VendorFormDocument[];
  onChange: (next: VendorFormDocument[]) => void;
  documentTypeOptions: readonly string[];
  acceptedFileTypes: readonly string[];
  maxSizeBytes: number;
  error?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUploadField({
  label,
  value,
  onChange,
  documentTypeOptions,
  acceptedFileTypes,
  maxSizeBytes,
  error,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingNames, setUploadingNames] = useState<string[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);

  // Tracks the latest documents array synchronously across the async loop
  // below — `value` (the prop) only reflects the last completed render, so
  // uploading multiple files back-to-back would otherwise have each
  // iteration's onChange overwrite the previous one instead of accumulating.
  const valueRef = useRef(value);
  valueRef.current = value;

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    const errors: string[] = [];

    for (const file of files) {
      if (!acceptedFileTypes.includes(file.type)) {
        errors.push(`${file.name}: unsupported file type`);
        continue;
      }
      if (file.size > maxSizeBytes) {
        errors.push(`${file.name}: exceeds ${formatFileSize(maxSizeBytes)} limit`);
        continue;
      }

      setUploadingNames((prev) => [...prev, file.name]);
      try {
        const result = await uploadDocument(file);
        const newDoc: VendorFormDocument = {
          id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          type: documentTypeOptions[0],
          file,
          previewUrl: result.url,
        };
        const next = [...valueRef.current, newDoc];
        valueRef.current = next;
        onChange(next);
      } finally {
        setUploadingNames((prev) => prev.filter((n) => n !== file.name));
      }
    }

    setFileErrors(errors);
  }

  function removeDoc(id: string) {
    onChange(value.filter((d) => d.id !== id));
  }

  function updateDocType(id: string, type: string) {
    onChange(value.map((d) => (d.id === id ? { ...d, type } : d)));
  }

  return (
    <div className="flex flex-col gap-2 lg:col-span-2">
      <span className="text-sm font-medium text-neutral-700">{label}</span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files.length) void handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors",
          isDragging ? "border-brand-400 bg-brand-50" : "border-neutral-200 hover:bg-neutral-50",
          error && "border-danger-300",
        )}
      >
        <Upload className="h-6 w-6 text-neutral-400" aria-hidden="true" />
        <p className="text-sm text-neutral-600">
          <span className="font-medium text-brand-600">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-neutral-400">PDF, JPG, or PNG — up to {formatFileSize(maxSizeBytes)}</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={acceptedFileTypes.join(",")}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && <span className="text-xs text-danger-600">{error}</span>}
      {fileErrors.map((msg) => (
        <span key={msg} className="text-xs text-danger-600">
          {msg}
        </span>
      ))}

      {uploadingNames.map((name) => (
        <div key={name} className="flex items-center gap-2 rounded-lg border border-neutral-100 bg-neutral-50 px-3 py-2">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-neutral-200">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-brand-500" />
          </div>
          <span className="text-xs text-neutral-500">Uploading {name}…</span>
        </div>
      ))}

      {value.length > 0 && (
        <ul className="flex flex-col gap-2">
          {value.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center gap-3 rounded-lg border border-neutral-200 px-3 py-2"
            >
              <FileText className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-neutral-800">{doc.file.name}</p>
                <p className="text-xs text-neutral-400">{formatFileSize(doc.file.size)}</p>
              </div>
              <select
                value={doc.type}
                onChange={(e) => updateDocType(doc.id, e.target.value)}
                className="rounded-md border border-neutral-200 py-1 pl-2 pr-6 text-xs text-neutral-600"
              >
                {documentTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeDoc(doc.id)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-400 hover:bg-danger-50 hover:text-danger-600"
                aria-label={`Remove ${doc.file.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
