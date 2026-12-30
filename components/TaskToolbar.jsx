"use client";

import { ArrowUpDown, ChevronDown, Flag, RotateCw, Search, X } from "lucide-react";
import { LIMITS, PRIORITIES } from "@/lib/constants";
import { cn } from "@/lib/ui";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export default function TaskToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  sort,
  onSortChange,
  stats,
  loading = false,
  refreshing = false,
  onRefresh,
  onClearFilters,
  hasActiveFilters = false,
  searchInputRef,
  disabled = false,
}) {
  const counts = {
    all: stats.total,
    active: stats.active,
    completed: stats.completed,
  };

  return (
    <div className="glass rounded-3xl p-4 sm:p-5" data-testid="task-toolbar">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="task-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by title or description..."
            aria-label="Search tasks"
            autoComplete="off"
            maxLength={LIMITS.search}
            className="field h-11 pl-10 pr-20"
            data-testid="task-search"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-surface-strong hover:text-ink"
              aria-label="Clear search"
              title="Clear search"
              data-testid="clear-search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-bold text-muted sm:block">
              /
            </kbd>
          )}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing || loading || disabled}
          className="btn-secondary h-11 shrink-0 self-start px-4 sm:self-auto"
          aria-label="Refresh tasks"
          title="Refresh tasks"
          data-testid="refresh-tasks"
        >
          <RotateCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
          <span className="hidden lg:inline">Refresh</span>
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex w-full items-center gap-1 overflow-x-auto rounded-2xl border border-line bg-input p-1 sm:w-auto"
          role="group"
          aria-label="Filter tasks by status"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusChange(tab.value)}
                aria-pressed={active}
                data-filter-status={tab.value}
                className={cn(
                  "flex min-w-fit flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-bold transition-all duration-200 sm:flex-none",
                  active
                    ? "bg-surface-strong text-ink shadow-[0_4px_14px_-8px_rgba(0,0,0,0.4)] ring-1 ring-inset ring-line"
                    : "text-muted hover:text-ink"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "inline-flex min-w-5 justify-center rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                    active ? "bg-accent/15 text-accent" : "bg-surface text-muted"
                  )}
                >
                  {loading ? "…" : counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[150px] flex-1 sm:w-[166px] sm:flex-none">
            <Flag
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <select
              value={priorityFilter}
              onChange={(event) => onPriorityChange(event.target.value)}
              aria-label="Filter by priority"
              data-filter-priority
              className="field h-10 w-full cursor-pointer appearance-none pl-9 pr-9 text-[13px] font-semibold"
            >
              <option value="all">All priorities</option>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority} priority
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>

          <div className="relative min-w-[150px] flex-1 sm:w-[154px] sm:flex-none">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value)}
              aria-label="Sort tasks"
              data-sort
              className="field h-10 w-full cursor-pointer appearance-none pl-9 pr-9 text-[13px] font-semibold"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority">Priority first</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] font-bold text-accent transition hover:bg-accent/10"
              title="Reset search and filters"
              data-testid="reset-filters"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
