import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/Card";

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <Card>
      <div className="border-b border-neutral-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-neutral-500">{description}</p>}
      </div>
      {/* Single column through tablet (≤1023px) per the responsive plan —
          only widen to 2 columns at laptop/desktop (lg: ≥1024px). */}
      <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">{children}</CardContent>
    </Card>
  );
}
