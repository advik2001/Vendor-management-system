import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SavedView } from "@/types/vendorTable";

interface SavedViewsState {
  views: SavedView[];
  addView: (view: SavedView) => void;
  removeView: (id: string) => void;
}

export const useSavedViewsStore = create<SavedViewsState>()(
  persist(
    (set) => ({
      views: [],
      addView: (view) => set((state) => ({ views: [...state.views, view] })),
      removeView: (id) =>
        set((state) => ({ views: state.views.filter((v) => v.id !== id) })),
    }),
    { name: "vms-vendor-directory-saved-views" },
  ),
);
