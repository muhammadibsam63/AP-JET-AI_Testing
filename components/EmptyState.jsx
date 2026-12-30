"use client";

import { ClipboardList, Plus, RotateCcw, SearchX } from "lucide-react";

export default function EmptyState({
  filtered = false,
  onClearFilters,
  onNewTask,
  createDisabled = false,
}) {
  if (filtered) {
    return (
      <div className="glass rounded-3xl px-6 py-14 text-center sm:py-16">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-accent/10 text-accent ring-1 ring-inset ring-accent/20">
          <SearchX className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
        </div>
        <h3 className="mt-5 text-xl font-extrabold tracking-tight">No tasks match</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          Try a different search term, or reset the filters to see everything in your workspace.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onClearFilters} className="btn-secondary">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear filters
          </button>
          <button
            type="button"
            onClick={onNewTask}
            disabled={createDisabled}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New task
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl px-6 py-14 text-center sm:py-20">
      <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-accent/10 text-accent ring-1 ring-inset ring-accent/20">
        <ClipboardList className="h-9 w-9" strokeWidth={1.8} aria-hidden="true" />
        <span className="brand-gradient absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full text-white shadow-[0_8px_18px_-6px_var(--accent-glow)]">
          <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
        </span>
      </div>
      <h3 className="mt-6 text-xl font-extrabold tracking-tight">Your workspace is clear</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
        Create your first task and TaskFlow will keep your priorities, progress, and momentum in
        sync.
      </p>
      <button
        type="button"
        onClick={onNewTask}
        disabled={createDisabled}
        className="btn-primary mx-auto mt-7"
        data-testid="empty-create-task"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Create your first task
      </button>
    </div>
  );
}
