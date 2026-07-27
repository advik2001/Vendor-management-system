import { useEffect, useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import type { Vendor } from "@/types/vendor";
import { getVendors } from "@/api/handlers/vendors.api";

interface VendorPickerProps {
  excludeIds: string[];
  onSelect: (vendor: Vendor) => void;
  disabled?: boolean;
  disabledReason?: string;
}

export function VendorPicker({ excludeIds, onSelect, disabled, disabledReason }: VendorPickerProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Vendor[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setIsSearching(true);
    const handle = setTimeout(async () => {
      const res = await getVendors({ search: query, page: 1, pageSize: 8 });
      if (!cancelled) {
        setResults(res.data.filter((v) => !excludeIds.includes(v.id)));
        setIsSearching(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query, excludeIds]);

  function handleSelect(vendor: Vendor) {
    onSelect(vendor);
    setQuery("");
    setResults([]);
    setIsOpen(false);
  }

  if (disabled) {
    return (
      <span className="text-sm text-neutral-400" title={disabledReason}>
        {disabledReason}
      </span>
    );
  }

  return (
    <div className="relative w-full max-w-xs" ref={ref}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Add a vendor to compare…"
          className="w-full rounded-lg border border-dashed border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-solid focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        />
      </div>

      {isOpen && query.trim() && (
        <div className="absolute left-0 top-full z-20 mt-1 w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg">
          {isSearching ? (
            <p className="px-3 py-3 text-sm text-neutral-400">Searching…</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-neutral-400">No matching vendors.</p>
          ) : (
            results.map((vendor) => (
              <button
                key={vendor.id}
                type="button"
                onClick={() => handleSelect(vendor)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-neutral-50"
              >
                <span className="min-w-0 truncate">
                  <span className="font-medium text-neutral-800">{vendor.name}</span>
                  <span className="ml-1.5 text-xs text-neutral-400">{vendor.vendorCode}</span>
                </span>
                <Plus className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
