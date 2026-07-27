import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useToastStore, type ToastTone } from "@/store/toastStore";
import { cn } from "@/utils/cn";

const TONE_STYLES: Record<ToastTone, { icon: typeof CheckCircle2; className: string }> = {
  success: { icon: CheckCircle2, className: "text-success-600" },
  error: { icon: TriangleAlert, className: "text-danger-600" },
  info: { icon: Info, className: "text-brand-600" },
};

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone];
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className="flex items-start gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg"
          >
            <Icon className={cn("h-5 w-5 shrink-0", style.className)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-neutral-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 truncate text-xs text-neutral-500">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="shrink-0 rounded-md p-1 text-neutral-400 hover:bg-neutral-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
