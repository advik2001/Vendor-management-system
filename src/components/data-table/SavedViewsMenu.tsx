import { useEffect, useRef, useState } from "react";
import { Bookmark, Plus, Trash2 } from "lucide-react";
import type { SavedView } from "@/types/vendorTable";

interface SavedViewsMenuProps {
  views: SavedView[];
  onApply: (view: SavedView) => void;
  onDelete: (id: string) => void;
  onSaveCurrent: (name: string) => void;
}

export function SavedViewsMenu({ views, onApply, onDelete, onSaveCurrent }: SavedViewsMenuProps) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
        setIsSaving(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSaveCurrent(trimmed);
    setName("");
    setIsSaving(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
      >
        <Bookmark className="h-4 w-4" aria-hidden="true" />
        Views
        {views.length > 0 && (
          <span className="rounded-full bg-neutral-100 px-1.5 text-xs font-semibold text-neutral-600">
            {views.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-64 rounded-lg border border-neutral-200 bg-white p-2 shadow-lg">
          {views.length === 0 && !isSaving && (
            <p className="px-2 py-1.5 text-sm text-neutral-500">No saved views yet.</p>
          )}
          {views.map((view) => (
            <div
              key={view.id}
              className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50"
            >
              <button
                type="button"
                className="flex-1 truncate text-left"
                onClick={() => {
                  onApply(view);
                  setOpen(false);
                }}
              >
                {view.name}
              </button>
              <button
                type="button"
                onClick={() => onDelete(view.id)}
                className="rounded p-1 text-neutral-400 hover:bg-danger-50 hover:text-danger-600"
                aria-label={`Delete saved view ${view.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          <div className="mt-1 border-t border-neutral-100 pt-1">
            {isSaving ? (
              <div className="flex items-center gap-1 px-2 py-1">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  placeholder="View name"
                  className="min-w-0 flex-1 rounded-md border border-neutral-200 px-2 py-1 text-sm"
                />
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-md bg-brand-600 px-2 py-1 text-xs font-medium text-white hover:bg-brand-700"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsSaving(true)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-brand-600 hover:bg-brand-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Save current view as…
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
