"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/ui";

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

const TONES = {
  success: "bg-low/10 text-low",
  error: "bg-high/10 text-high",
  info: "bg-accent/10 text-accent",
};

export default function ToastRegion({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end sm:p-0"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className="toast-enter pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-[var(--dialog-bg)] px-4 py-3 shadow-[var(--shadow-modal)] backdrop-blur-2xl sm:w-auto sm:min-w-[290px]"
            role="status"
          >
            <span
              className={cn(
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                TONES[toast.type] || TONES.info
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="flex-1 self-center text-[13px] font-semibold leading-relaxed text-ink">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="icon-btn h-7 w-7 shrink-0"
              aria-label="Dismiss notification"
              title="Dismiss"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
