import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import { useVendorProjects } from "@/hooks/useVendorDetails";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const STATUS_CLASS: Record<string, string> = {
  Ongoing: "bg-brand-50 text-brand-700",
  Completed: "bg-success-50 text-success-700",
  "On Hold": "bg-warning-50 text-warning-700",
};

export function ProjectsTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const { data: projects, isLoading } = useVendorProjects(vendor.id);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500">No projects associated with this vendor.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {projects.map((project) => (
        <Card key={project.id} className="p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium text-neutral-900">{project.name}</p>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
                STATUS_CLASS[project.status] ?? "bg-neutral-100 text-neutral-600",
              )}
            >
              {project.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            {formatDate(project.startDate)}
            {project.endDate ? ` – ${formatDate(project.endDate)}` : " – Ongoing"}
          </p>
          <p className="mt-1 text-sm font-medium text-neutral-700">{formatCurrency(project.value)}</p>
        </Card>
      ))}
    </div>
  );
}
