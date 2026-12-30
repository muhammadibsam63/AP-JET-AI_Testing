"use client";

import { Check, CircleCheck, Clock3, Pencil, Trash2 } from "lucide-react";
import { PRIORITY_META } from "@/lib/constants";
import { cn, formatDateTime } from "@/lib/ui";

export default function TaskCard({ task, busy = false, onToggle, onEdit, onDelete }) {
  const meta = PRIORITY_META[task.priority] || PRIORITY_META.Medium;
  const stamp = task.completed
    ? task.updatedAt || task.createdAt
    : task.updatedAt || task.createdAt;

  return (
    <article
      data-task-id={task.id}
      data-task-title={task.title}
      data-task-completed={task.completed ? "true" : "false"}
      aria-busy={busy || undefined}
      className={cn("task-card glass glass-lift group", task.completed && "opacity-80")}
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as active`
              : `Mark "${task.title}" as completed`
          }
          title={task.completed ? "Mark as active" : "Mark as completed"}
          onClick={() => onToggle(task)}
          disabled={busy}
          data-testid="task-toggle"
          className={cn(
            "check-button mt-0.5",
            task.completed && "check-button-checked"
          )}
        >
          <Check className="h-4 w-4" strokeWidth={3.2} aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em]",
                meta.badgeClass
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} aria-hidden="true" />
              {meta.label}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em]",
                task.completed
                  ? "border-low/20 bg-low/10 text-low"
                  : "border-medium/20 bg-medium/10 text-medium"
              )}
            >
              {task.completed ? (
                <CircleCheck className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Clock3 className="h-3 w-3" aria-hidden="true" />
              )}
              {task.completed ? "Completed" : "Active"}
            </span>
          </div>

          <h3
            className={cn(
              "mt-2.5 break-words text-[15px] font-bold leading-snug tracking-tight transition-colors duration-300 sm:text-base",
              task.completed ? "text-muted line-through decoration-line-strong" : "text-ink"
            )}
          >
            {task.title}
          </h3>

          {task.description ? (
            <p className="mt-1.5 whitespace-pre-line break-words text-[13px] leading-relaxed text-muted">
              {task.description}
            </p>
          ) : null}

          {task.dueDate ? (
            <p className="mt-2.5 text-[11px] font-semibold text-ink-soft">
              Target date <span className="font-bold">{task.dueDate}</span>
            </p>
          ) : null}

          <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {task.completed ? "Completed" : "Updated"} {formatDateTime(stamp)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            disabled={busy}
            className="icon-btn h-9 w-9 sm:h-10 sm:w-10"
            aria-label={`Edit "${task.title}"`}
            title="Edit task"
            data-testid="task-edit"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            disabled={busy}
            className="icon-btn icon-btn-danger h-9 w-9 sm:h-10 sm:w-10"
            aria-label={`Delete "${task.title}"`}
            title="Delete task"
            data-testid="task-delete"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
