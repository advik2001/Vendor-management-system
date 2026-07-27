import type { UseFormRegisterReturn } from "react-hook-form";
import { TextField } from "./TextField";

interface PhoneFieldProps {
  label: string;
  error?: string;
  registration?: UseFormRegisterReturn;
  fullWidth?: boolean;
}

export function PhoneField({ label, error, registration, fullWidth }: PhoneFieldProps) {
  return (
    <TextField
      type="tel"
      label={label}
      error={error}
      registration={registration}
      fullWidth={fullWidth}
      placeholder="+91 98765 43210"
    />
  );
}
