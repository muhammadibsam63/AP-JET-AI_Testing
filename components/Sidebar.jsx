"use client";

import { useRef } from "react";
import {
  CheckCircle2,
  CircleDot,
  Database,
  Flame,
  LayoutDashboard,
  ListChecks,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import ProgressRing from "./ProgressRing";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/ui";

const STATUS_COPY = {
  connected: "Connected & synced",
  checking: "Checking connection...",
  unconfigured: "Awaiting connection",
  unavailable: "Connection unavailable",
};

export default function Sidebar({
  mode = "desktop",
  onClose,
  activeView = "overview",
  stats = { total: 0, active: 0, completed: 0, completionRate: 0 },
  dbState = "checking",
  dataMode = null,
  onNavigate,
  onNewTask,
}) {
  const isDrawer = mode === "drawer";
  const panelRef = useRef(null);
  const connected = dbState === "connected";
  const demoMode = dataMode === "demo";
  const showCounts = dbState === "connected";

  useDialog(onClose, panelRef, isDrawer);

  const items = [
    { key: "overview", label: "Overview", icon: LayoutDashboard, count: stats.total },
    { key: "active", label: "Active tasks", icon: CircleDot, count: stats.active },
    { key: "completed", label: "Completed", icon: CheckCircle2, count: stats.completed },
    { key: "high", label: "High priority", icon: Flame, count: stats.priorities?.High ?? 0 },
  ];

  const dotClass = connected
    ? demoMode
      ? "bg-accent shadow-[0_0_10px_var(--accent-glow)]"
      : "bg-low shadow-[0_0_10px_var(--low)]"
    : dbState === "checking"
      ? "bg-medium animate-pulse"
      : "bg-high";

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      role={isDrawer ? "dialog" : undefined}
      aria-modal={isDrawer ? true : undefined}
      aria-label={isDrawer ? "Navigation" : "Primary navigation"}
      className={cn(
        "w-[280px] shrink-0 flex-col border-r border-line bg-[var(--sidebar-bg)] backdrop-blur-2xl",
        isDrawer
          ? "drawer-enter flex h-full shadow-2xl"
          : "fixed inset-y-0 left-0 z-30 hidden lg:flex"
      )}
    >
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <div className="flex items-center gap-3">
          <div className="brand-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-[0_12px_28px_-10px_var(--accent-glow)]">
            <ListChecks className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight">TaskFlow</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-muted">
              Smart task manager
            </p>
          </div>
        </div>
        {isDrawer ? (
          <button
            type="button"
            onClick={onClose}
            className="icon-btn h-9 w-9"
            aria-label="Close navigation"
            data-autofocus
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="px-4 pt-3">
        <p className="px-1 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
          Workspace
        </p>
        <nav className="flex flex-col gap-1.5" aria-label="Task views">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate?.(item.key)}
                aria-current={active ? "page" : undefined}
                data-nav-view={item.key}
                className={cn("nav-item", active && "nav-item-active")}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors",
                    active
                      ? "brand-gradient text-white shadow-[0_8px_18px_-8px_var(--accent-glow)]"
                      : "bg-surface text-muted"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex-1 text-sm font-semibold">{item.label}</span>
                <span
                  className={cn(
                    "min-w-[26px] rounded-full px-2 py-0.5 text-center text-[11px] font-bold tabular-nums",
                    active ? "bg-accent/15 text-accent" : "bg-surface text-muted"
                  )}
                >
                  {showCounts ? item.count : "—"}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="glass mx-4 mt-6 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Completion
          </p>
          <span className="text-[11px] font-bold tabular-nums text-muted">
            {stats.completed}/{stats.total}
          </span>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <ProgressRing value={showCounts ? stats.completionRate : 0} size={64} stroke={6} showLabel={false} />
          <div className="min-w-0">
            <p className="text-[1.65rem] font-extrabold leading-none tracking-tight tabular-nums">
              {showCounts ? stats.completionRate : 0}%
            </p>
            <p className="mt-1.5 text-xs font-medium text-muted">of all tasks done</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNewTask}
          disabled={!connected}
          className="btn-primary mt-5 w-full py-2.5 text-[13px]"
          title={connected ? "Add a new task" : "Connect MongoDB to add tasks"}
          data-testid="sidebar-add-task"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add new task
        </button>
      </div>

      <div className="mt-auto px-4 pb-5 pt-6">
        <div className="rounded-2xl border border-line bg-surface px-3.5 py-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                connected
                  ? demoMode
                    ? "bg-accent/10 text-accent"
                    : "bg-low/10 text-low"
                  : dbState === "checking"
                    ? "bg-medium/10 text-medium"
                    : "bg-high/10 text-high"
              )}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <div
              className="min-w-0 flex-1"
              title={
                connected && demoMode
                  ? "In-memory demo storage — add MONGODB_URI in Settings for persistence"
                  : undefined
              }
            >
              <p className="text-xs font-bold text-ink" data-testid="storage-mode">
                {connected && demoMode ? "Demo mode" : "MongoDB"}
              </p>
              <p
                className="truncate text-[11px] font-medium text-muted"
                data-testid="storage-status"
              >
                {connected && demoMode
                  ? "In-memory · resets on restart"
                  : STATUS_COPY[dbState] ?? STATUS_COPY.checking}
              </p>
            </div>
            <span className={cn("h-2 w-2 shrink-0 rounded-full", dotClass)} aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3.5 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
          TaskFlow · Focus mode
        </p>
      </div>
    </aside>
  );
}
