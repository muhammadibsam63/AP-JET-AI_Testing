"use client";

import { useRef } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { useDialog } from "@/hooks/useDialog";

export default function ConfirmDialog({
  task,
  deleting = false,
  onCancel,
  onConfirm,
}) {
  const panelRef = useRef(null);

  function requestClose() {
    if (!deleting) onCancel?.();
  }

  useDialog(requestClose, panelRef);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="overlay-enter absolute inset-0 bg-[#030712]/70 backdrop-blur-sm"
        onClick={requestClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-desc"
        className="relative z-10 w-full max-w-md rounded-[28px] border border-line bg-[var(--dialog-bg)] p-6 shadow-[var(--shadow-modal)] backdrop-blur-2xl sm:p-7"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-high/10 text-high ring-1 ring-inset ring-high/25">
          <Trash2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2
          id="delete-dialog-title"
          className="mt-5 text-center text-xl font-extrabold tracking-tight"
        >
          Delete this task?
        </h2>
        <p
          id="delete-dialog-desc"
          className="mt-2 break-words text-center text-sm leading-relaxed text-muted"
        >
          “{task.title}” will be permanently removed from MongoDB. This action can’t be undone.
        </p>
        <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={requestClose}
            disabled={deleting}
            className="btn-secondary w-full sm:w-auto"
            data-autofocus
            data-testid="cancel-delete"
          >
            Keep task
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="btn-danger w-full sm:w-auto"
            data-testid="confirm-delete"
          >
            {deleting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
            {deleting ? "Deleting..." : "Delete permanently"}
          </button>
        </div>
      </div>
    </div>
  );
}
