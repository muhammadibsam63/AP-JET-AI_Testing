"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Info, ListChecks, Menu, Plus, RotateCw, WifiOff } from "lucide-react";
import Sidebar from "./Sidebar";
import ThemeToggle from "./ThemeToggle";
import StatsGrid from "./StatsGrid";
import TaskToolbar from "./TaskToolbar";
import TaskCard from "./TaskCard";
import InsightsPanel from "./InsightsPanel";
import EmptyState from "./EmptyState";
import SetupPanel from "./SetupPanel";
import TaskModal from "./TaskModal";
import ConfirmDialog from "./ConfirmDialog";
import ToastRegion from "./ToastRegion";
import { EMPTY_STATS } from "@/lib/constants";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/ui";

function makeQueryKey(query) {
  return [query.statusFilter, query.priorityFilter, query.sort, query.search.trim()].join("|");
}

export default function DashboardClient() {
  const [dbState, setDbState] = useState("checking");
  const [storeMode, setStoreMode] = useState(null);
  const [dbError, setDbError] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [dataKey, setDataKey] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [refreshing, setRefreshing] = useState(false);
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [modalState, setModalState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const requestSeq = useRef(0);
  const hasLoadedRef = useRef(false);
  const busyRef = useRef(new Set());
  const searchInputRef = useRef(null);
  const toastTimers = useRef(new Map());
  const toastIdRef = useRef(0);
  const listRef = useRef(null);
  const dashboardRef = useRef(null);
  const listAnimatedKeyRef = useRef(null);

  const dismissToast = useCallback((id) => {
    const timer = toastTimers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info") => {
    const id = ++toastIdRef.current;
    setToasts((current) => [...current.slice(-2), { id, type, message }]);
    const timer = window.setTimeout(() => {
      toastTimers.current.delete(id);
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4800);
    toastTimers.current.set(id, timer);
  }, []);

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const markBusy = useCallback((id, busy) => {
    if (busy) busyRef.current.add(id);
    else busyRef.current.delete(id);
    setBusyIds(new Set(busyRef.current));
  }, []);

  const fetchTasks = useCallback(
    async ({ manual = false, override = null } = {}) => {
      const seq = ++requestSeq.current;
      if (manual) setRefreshing(true);

      const query = override || { statusFilter, priorityFilter, sort, search };
      const queryKey = makeQueryKey(query);
      const params = new URLSearchParams({
        status: query.statusFilter,
        priority: query.priorityFilter,
        sort: query.sort,
      });
      const trimmedSearch = query.search.trim();
      if (trimmedSearch) params.set("q", trimmedSearch);

      try {
        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
        });
        let data = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (seq !== requestSeq.current) return;

        if (response.ok && data?.ok) {
          setDbState("connected");
          setDbError("");
          if (data.mode) setStoreMode(data.mode);
          setTasks(Array.isArray(data.tasks) ? data.tasks : []);
          setStats(data.stats || EMPTY_STATS);
          setDataKey(queryKey);
          hasLoadedRef.current = true;
        } else {
          const code = data?.error?.code;
          const message = data?.error?.message || "Something went wrong while loading tasks.";
          if (code === "MONGODB_NOT_CONFIGURED") {
            setDbState("unconfigured");
            setDbError(message);
            setTasks([]);
            setStats(EMPTY_STATS);
            setDataKey(null);
          } else if (response.status >= 500) {
            setDbState("unavailable");
            setDbError(message);
            if (manual) showToast(message, "error");
          } else {
            showToast(message, "error");
          }
        }
      } catch {
        if (seq !== requestSeq.current) return;
        setDbState("unavailable");
        setDbError("TaskFlow couldn't reach the server. Check your connection and try again.");
        if (manual) showToast("Couldn't reach the server. Please try again.", "error");
      } finally {
        if (manual) setRefreshing(false);
        if (seq === requestSeq.current) setInitialLoading(false);
      }
    },
    [statusFilter, priorityFilter, sort, search, showToast]
  );

  useEffect(() => {
    const delay = hasLoadedRef.current ? 220 : 0;
    const timer = window.setTimeout(() => {
      fetchTasks();
    }, delay);
    return () => {
      window.clearTimeout(timer);
      requestSeq.current += 1;
    };
  }, [fetchTasks]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) {
          return;
        }
      }
      if (searchInputRef.current) {
        event.preventDefault();
        searchInputRef.current.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (dbState !== "connected" || initialLoading || prefersReducedMotion()) return undefined;
    const scope = dashboardRef.current;
    if (!scope) return undefined;
    const targets = scope.querySelectorAll(".stat-card");
    if (!targets.length) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "opacity,transform",
        }
      );
    }, scope);
    return () => ctx.revert();
  }, [dbState, initialLoading]);

  useEffect(() => {
    if (dbState !== "connected" || !dataKey) return undefined;
    if (listAnimatedKeyRef.current === dataKey) return undefined;
    if (prefersReducedMotion()) return undefined;
    const scope = listRef.current;
    if (!scope) return undefined;
    const targets = scope.querySelectorAll(".task-card");
    if (!targets.length) return undefined;
    listAnimatedKeyRef.current = dataKey;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 16, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "opacity,transform",
        }
      );
    }, scope);
    return () => ctx.revert();
  }, [dataKey, dbState]);

  function openCreate() {
    if (dbState !== "connected") return;
    setSidebarOpen(false);
    setModalState({ mode: "create" });
  }

  function handleNavigate(view) {
    setSidebarOpen(false);
    if (view === "overview") {
      setStatusFilter("all");
      setPriorityFilter("all");
      setSearch("");
    } else if (view === "active") {
      setStatusFilter("active");
      setPriorityFilter("all");
      setSearch("");
    } else if (view === "completed") {
      setStatusFilter("completed");
      setPriorityFilter("all");
      setSearch("");
    } else if (view === "high") {
      setStatusFilter("all");
      setPriorityFilter("High");
      setSearch("");
    }
  }

  function handleClearFilters() {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
  }

  function handleStatusChange(next) {
    if (next === statusFilter) return;
    setStatusFilter(next);
  }

  function handlePriorityChange(next) {
    if (next === priorityFilter) return;
    setPriorityFilter(next);
  }

  function handleSortChange(next) {
    if (next === sort) return;
    setSort(next);
  }

  async function handleRetry() {
    setDbState("checking");
    setDbError("");
    setInitialLoading(true);
    await fetchTasks();
  }

  async function handleRefresh() {
    if (refreshing || dbState !== "connected") return;
    await fetchTasks({ manual: true });
  }

  async function handleSave(payload, task) {
    const editing = Boolean(task?.id);
    let response;
    try {
      response = await fetch(editing ? `/api/tasks/${task.id}` : "/api/tasks", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error("TaskFlow couldn't reach the server. Check your connection and try again.");
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data?.ok) {
      const code = data?.error?.code;
      const message = data?.error?.message || "Couldn't save the task. Please try again.";
      if (code === "MONGODB_NOT_CONFIGURED") {
        setModalState(null);
        setDbState("unconfigured");
        setDbError(message);
        setInitialLoading(false);
      } else if (code === "TASK_NOT_FOUND") {
        fetchTasks();
      }
      const error = new Error(message);
      error.code = code;
      throw error;
    }

    setModalState(null);
    setDbState("connected");
    if (data.mode) setStoreMode(data.mode);
    showToast(editing ? "Task updated." : "Task created.", "success");

    let nextStatus = statusFilter;
    let nextPriority = priorityFilter;
    let nextSearch = search;

    if (!editing) {
      const createdPriority = payload.priority || "Medium";
      const term = search.trim().toLowerCase();
      const haystack = `${payload.title || ""} ${payload.description || ""}`.toLowerCase();
      if (statusFilter === "completed") nextStatus = "all";
      if (priorityFilter !== "all" && priorityFilter !== createdPriority) nextPriority = "all";
      if (term && !haystack.includes(term)) nextSearch = "";

      if (nextStatus !== statusFilter) setStatusFilter(nextStatus);
      if (nextPriority !== priorityFilter) setPriorityFilter(nextPriority);
      if (nextSearch !== search) setSearch(nextSearch);
    }

    await fetchTasks({
      override: {
        statusFilter: nextStatus,
        priorityFilter: nextPriority,
        search: nextSearch,
        sort,
      },
    });
  }

  async function handleToggle(task) {
    if (!task?.id || busyRef.current.has(task.id)) return;
    const nextCompleted = !task.completed;
    markBusy(task.id, true);

    try {
      let response;
      try {
        response = await fetch(`/api/tasks/${task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: nextCompleted }),
        });
      } catch {
        showToast("TaskFlow couldn't reach the server. Please try again.", "error");
        return;
      }

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok || !data?.ok) {
        const code = data?.error?.code;
        const message = data?.error?.message || "Couldn't update the task. Please try again.";
        if (code === "TASK_NOT_FOUND") {
          showToast("That task no longer exists. Refreshing your list.", "info");
          await fetchTasks();
        } else if (code === "MONGODB_NOT_CONFIGURED") {
          setDbState("unconfigured");
          setDbError(message);
          setInitialLoading(false);
        } else if (response.status >= 500) {
          setDbState("unavailable");
          setDbError(message);
          setInitialLoading(false);
        } else {
          showToast(message, "error");
        }
        return;
      }

      if (data.task) {
        setTasks((current) =>
          current.map((item) => (item.id === task.id ? data.task : item))
        );
      }
      if (data.mode) setStoreMode(data.mode);
      showToast(
        nextCompleted ? "Task marked as completed." : "Task moved back to active.",
        "success"
      );
      await fetchTasks();
    } finally {
      markBusy(task.id, false);
    }
  }

  async function handleConfirmDelete() {
    const target = deleteTarget;
    if (!target?.id || deleting) return;
    setDeleting(true);

    try {
      let response;
      try {
        response = await fetch(`/api/tasks/${target.id}`, { method: "DELETE" });
      } catch {
        showToast("TaskFlow couldn't reach the server. Please try again.", "error");
        return;
      }

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok || !data?.ok) {
        const code = data?.error?.code;
        const message = data?.error?.message || "Couldn't delete the task. Please try again.";
        if (code === "TASK_NOT_FOUND") {
          setDeleteTarget(null);
          showToast("That task was already removed. Refreshing your list.", "info");
          await fetchTasks();
        } else if (code === "MONGODB_NOT_CONFIGURED") {
          setDeleteTarget(null);
          setDbState("unconfigured");
          setDbError(message);
          setInitialLoading(false);
        } else if (response.status >= 500) {
          setDeleteTarget(null);
          setDbState("unavailable");
          setDbError(message);
          setInitialLoading(false);
        } else {
          showToast(message, "error");
        }
        return;
      }

      setDeleteTarget(null);
      if (data.mode) setStoreMode(data.mode);
      setTasks((current) => current.filter((item) => item.id !== target.id));
      showToast("Task deleted.", "success");
      await fetchTasks();
    } finally {
      setDeleting(false);
    }
  }

  const hasActiveFilters = Boolean(
    search.trim() || statusFilter !== "all" || priorityFilter !== "all"
  );

  let activeView = "custom";
  if (statusFilter === "all" && priorityFilter === "all") activeView = "overview";
  else if (statusFilter === "active" && priorityFilter === "all") activeView = "active";
  else if (statusFilter === "completed" && priorityFilter === "all") activeView = "completed";
  else if (statusFilter === "all" && priorityFilter === "High") activeView = "high";

  let listHeading = "All tasks";
  if (search.trim()) listHeading = "Search results";
  else if (statusFilter === "active" && priorityFilter === "all") listHeading = "Active tasks";
  else if (statusFilter === "completed" && priorityFilter === "all") listHeading = "Completed tasks";
  else if (statusFilter === "all" && priorityFilter !== "all") listHeading = `${priorityFilter} priority`;
  else if (statusFilter !== "all" && priorityFilter !== "all") {
    listHeading = `${priorityFilter} priority · ${statusFilter}`;
  }

  const summaryText = hasActiveFilters
    ? `Showing ${tasks.length} of ${stats.total} ${stats.total === 1 ? "task" : "tasks"}`
    : stats.total === 0
      ? "Nothing here yet — create your first task."
      : `All ${stats.total} ${stats.total === 1 ? "task" : "tasks"} in view.`;

  let content;
  if (dbState === "unconfigured") {
    content = <SetupPanel onRetry={handleRetry} retrying={false} />;
  } else if (dbState === "unavailable") {
    content = <ConnectionErrorPanel message={dbError} onRetry={handleRetry} />;
  } else if (dbState === "checking" || initialLoading) {
    content = <DashboardSkeleton />;
  } else {
    content = (
      <div className="space-y-5 sm:space-y-6">
        <StatsGrid stats={stats} loading={false} />

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start xl:gap-6">
          <section aria-label="Task list" className="min-w-0 space-y-4">
            <TaskToolbar
              search={search}
              onSearchChange={setSearch}
              statusFilter={statusFilter}
              onStatusChange={handleStatusChange}
              priorityFilter={priorityFilter}
              onPriorityChange={handlePriorityChange}
              sort={sort}
              onSortChange={handleSortChange}
              stats={stats}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onClearFilters={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
              searchInputRef={searchInputRef}
              disabled={dbState !== "connected"}
            />

            <div className="flex flex-wrap items-end justify-between gap-2 px-1">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
                  {listHeading}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-muted" data-testid="task-summary">
                  {summaryText}
                </p>
              </div>
              {hasActiveFilters ? (
                <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-bold text-accent">
                  Filtered view
                </span>
              ) : null}
            </div>

            <div ref={listRef} className="flex flex-col gap-3.5 sm:gap-4">
              {tasks.length === 0 ? (
                <EmptyState
                  filtered={hasActiveFilters}
                  onClearFilters={handleClearFilters}
                  onNewTask={openCreate}
                  createDisabled={dbState !== "connected"}
                />
              ) : (
                tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    busy={busyIds.has(task.id)}
                    onToggle={handleToggle}
                    onEdit={(item) => setModalState({ mode: "edit", task: item })}
                    onDelete={(item) => setDeleteTarget(item)}
                  />
                ))
              )}
            </div>
          </section>

          <aside aria-label="Task insights" className="hidden xl:block">
            <InsightsPanel stats={stats} />
          </aside>
        </div>

        <div className="xl:hidden">
          <InsightsPanel stats={stats} />
        </div>
      </div>
    );
  }

  return (
    <div ref={dashboardRef} className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="ambient-grid absolute inset-0" />
        <div className="absolute -left-28 -top-36 h-[480px] w-[480px] rounded-full bg-accent/20 blur-[120px]" />
        <div className="absolute -right-24 top-16 h-[420px] w-[420px] rounded-full bg-accent-2/15 blur-[120px]" />
        <div className="absolute bottom-[-180px] left-1/3 h-[380px] w-[380px] rounded-full bg-medium/10 blur-[130px]" />
      </div>

      <Sidebar
        mode="desktop"
        activeView={activeView}
        stats={stats}
        dbState={dbState}
        dataMode={storeMode}
        onNavigate={handleNavigate}
        onNewTask={openCreate}
      />

      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="overlay-enter absolute inset-0 bg-[#030712]/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[280px]">
            <Sidebar
              mode="drawer"
              onClose={() => setSidebarOpen(false)}
              activeView={activeView}
              stats={stats}
              dbState={dbState}
              dataMode={storeMode}
              onNavigate={handleNavigate}
              onNewTask={openCreate}
            />
          </div>
        </div>
      ) : null}

      <div className="relative z-10 lg:pl-[280px]">
        <div className="mx-auto w-full max-w-[1500px] px-4 pb-20 pt-4 sm:px-6 sm:pt-6 lg:px-8 xl:px-10">
          <header className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="icon-btn h-10 w-10 lg:hidden"
                aria-label="Open navigation"
                title="Open navigation"
                data-testid="open-navigation"
              >
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2.5 lg:hidden">
                <span className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-[0_10px_22px_-10px_var(--accent-glow)]">
                  <ListChecks className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span className="text-base font-extrabold tracking-tight">TaskFlow</span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <button
                type="button"
                onClick={openCreate}
                disabled={dbState !== "connected"}
                className="btn-primary h-10 px-3.5 sm:h-11 sm:px-5"
                aria-label="Add new task"
                title={dbState === "connected" ? "Add new task" : "Connect MongoDB to add tasks"}
                data-testid="add-task-button"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                <span className="hidden sm:inline">New task</span>
              </button>
            </div>
          </header>

          <div className="mb-6 sm:mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
              Personal workspace
            </p>
            <h1 className="mt-1.5 text-[1.9rem] font-extrabold leading-[1.1] tracking-tight sm:text-4xl">
              Smart Task <span className="gradient-text">Dashboard</span>
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Plan with clarity, prioritize with intent, and watch your progress add up across
              every task.
            </p>
          </div>

          {dbState === "connected" && storeMode === "demo" ? (
            <div
              role="status"
              data-testid="demo-mode-banner"
              className="mb-5 flex items-start gap-3 rounded-2xl border border-medium/25 bg-medium/10 px-4 py-3.5 sm:mb-6"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-medium/15 text-medium">
                <Info className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">
                  Demo mode — in-memory storage
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted sm:text-[13px]">
                  Tasks work normally while the app is running, but they reset when the
                  server restarts or redeploys. Add{" "}
                  <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
                    MONGODB_URI
                  </code>{" "}
                  in Settings for permanent storage.
                </p>
              </div>
            </div>
          ) : null}

          {content}
        </div>
      </div>

      {modalState ? (
        <TaskModal
          key={modalState.mode === "edit" ? modalState.task.id : "create"}
          task={modalState.mode === "edit" ? modalState.task : null}
          onClose={() => setModalState(null)}
          onSave={handleSave}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          task={deleteTarget}
          deleting={deleting}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      ) : null}

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function ConnectionErrorPanel({ message, onRetry }) {
  return (
    <section
      className="glass rounded-3xl p-6 text-center sm:p-10"
      aria-labelledby="connection-error-title"
      data-testid="connection-error"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-high/10 text-high ring-1 ring-inset ring-high/20">
        <WifiOff className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2
        id="connection-error-title"
        className="mt-5 text-xl font-extrabold tracking-tight sm:text-2xl"
      >
        MongoDB connection unavailable
      </h2>
      <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-muted">
        {message || "TaskFlow couldn't reach MongoDB. Check the connection and try again."}
      </p>
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={onRetry}
          className="btn-primary"
          data-testid="retry-database"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Retry connection
        </button>
      </div>
      <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-muted">
        Make sure <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">MONGODB_URI</code>{" "}
        is correct and your MongoDB host allows connections from this app.
      </p>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div
      className="space-y-5 sm:space-y-6"
      aria-busy="true"
      aria-label="Loading TaskFlow workspace"
    >
      <StatsGrid stats={EMPTY_STATS} loading />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start xl:gap-6">
        <div className="min-w-0 space-y-4">
          <div className="skeleton h-[132px] sm:h-[152px]" />
          <div className="skeleton h-[150px]" />
          <div className="skeleton h-[150px]" />
          <div className="skeleton h-[150px]" />
        </div>
        <div className="skeleton hidden h-[430px] xl:block" />
      </div>
    </div>
  );
}
