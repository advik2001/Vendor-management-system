import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";

interface RepeatableFieldArrayProps<T extends { id: string }> {
  label: string;
  fields: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  renderRow: (field: T, index: number) => ReactNode;
  addLabel?: string;
  minItems?: number;
}

export function RepeatableFieldArray<T extends { id: string }>({
  label,
  fields,
  onAdd,
  onRemove,
  renderRow,
  addLabel = "Add",
  minItems = 1,
}: RepeatableFieldArrayProps<T>) {
  return (
    <div className="flex flex-col gap-3 lg:col-span-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-700">{label}</span>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      </div>
      {fields.map((field, index) => (
        <div key={field.id} className="relative rounded-lg border border-neutral-200 p-4">
          {fields.length > minItems && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md text-neutral-400 hover:bg-danger-50 hover:text-danger-600"
              aria-label={`Remove row ${index + 1}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <div className="grid grid-cols-1 gap-3 pr-8 lg:grid-cols-2">{renderRow(field, index)}</div>
        </div>
      ))}
    </div>
  );
}
