import type { InputHTMLAttributes } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/utils/cn";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label: string;
  error?: string;
  registration?: UseFormRegisterReturn;
  fullWidth?: boolean;
  className?: string;
}

export function TextField({
  label,
  error,
  registration,
  fullWidth,
  className,
  id,
  ...props
}: TextFieldProps) {
  const inputId = id ?? registration?.name;
  return (
    <div className={cn("flex flex-col gap-1", fullWidth && "lg:col-span-2")}>
      <label htmlFor={inputId} className="text-sm font-medium text-neutral-700">
        {label}
      </label>
      <input
        id={inputId}
        {...registration}
        {...props}
        aria-invalid={Boolean(error)}
        className={cn(
          "rounded-lg border bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40",
          error ? "border-danger-400" : "border-neutral-200",
          className,
        )}
      />
      {error && <span className="text-xs text-danger-600">{error}</span>}
    </div>
  );
}
