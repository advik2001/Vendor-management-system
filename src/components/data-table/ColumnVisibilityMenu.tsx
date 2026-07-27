import { useEffect, useRef, useState } from "react";
import { Columns3 } from "lucide-react";
import type { VisibilityState } from "@tanstack/react-table";

interface ColumnVisibilityMenuProps {
  columns: Array<{ id: string; label: string }>;
  visibility: VisibilityState;
  onChange: (next: VisibilityState) => void;
}

export function ColumnVisibilityMenu({ columns, visibility, onChange }: ColumnVisibilityMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function toggle(id: string) {
    const isVisible = visibility[id] !== false;
    onChange({ ...visibility, [id]: !isVisible });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
      >
        <Columns3 className="h-4 w-4" aria-hidden="true" />
        Columns
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-56 rounded-lg border border-neutral-200 bg-white p-2 shadow-lg">
          {columns.map((col) => (
            <label
              key={col.id}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50"
            >
              <input
                type="checkbox"
                checked={visibility[col.id] !== false}
                onChange={() => toggle(col.id)}
                className="h-3.5 w-3.5 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
              />
              {col.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
