import type { SelectHTMLAttributes } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/utils/cn";

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  label: string;
  error?: string;
  registration?: UseFormRegisterReturn;
  options: readonly string[];
  placeholder?: string;
  fullWidth?: boolean;
  className?: string;
}

export function SelectField({
  label,
  error,
  registration,
  options,
  placeholder = "Select…",
  fullWidth,
  className,
  id,
  ...props
}: SelectFieldProps) {
  const selectId = id ?? registration?.name;
  return (
    <div className={cn("flex flex-col gap-1", fullWidth && "lg:col-span-2")}>
      <label htmlFor={selectId} className="text-sm font-medium text-neutral-700">
        {label}
      </label>
      <select
        id={selectId}
        {...registration}
        {...props}
        aria-invalid={Boolean(error)}
        className={cn(
          "rounded-lg border bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-500/40",
          error ? "border-danger-400" : "border-neutral-200",
          className,
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-danger-600">{error}</span>}
    </div>
  );
}
