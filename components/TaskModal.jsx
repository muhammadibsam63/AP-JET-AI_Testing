"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  AlertTriangle,
  CalendarDays,
  LoaderCircle,
  Plus,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import { LIMITS, PRIORITIES, PRIORITY_META } from "@/lib/constants";
import { prefersReducedMotion } from "@/lib/motion";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/ui";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default function TaskModal({
  task = null,
  onClose,
  onSave,
}) {
  const isEdit = Boolean(task?.id);
  const panelRef = useRef(null);
  const titleRef = useRef(null);
  const descriptionRef = useRef(null);
  const dueDateRef = useRef(null);
  const submittingRef = useRef(false);
  const aliveRef = useRef(true);

  const [form, setForm] = useState(() => ({
    title: task?.title || "",
    description: task?.description || "",
    priority: task?.priority || "Medium",
    dueDate: task?.dueDate || "",
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      aliveRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !panelRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-modal-reveal]",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.05,
          delay: 0.08,
          ease: "power2.out",
          clearProps: "opacity,transform",
        }
      );
    }, panelRef);
    return () => ctx.revert();
  }, []);

  function requestClose() {
    if (submittingRef.current) return;
    onClose?.();
  }

  useDialog(requestClose, panelRef);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function focusFirstError(nextErrors) {
    if (nextErrors.title) titleRef.current?.focus();
    else if (nextErrors.description) descriptionRef.current?.focus();
    else if (nextErrors.dueDate) dueDateRef.current?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {};
    const title = form.title.trim();
    const description = form.description.trim();
    const dueDate = form.dueDate.trim();

    if (!title) nextErrors.title = "Task title is required.";
    else if (title.length > LIMITS.title) {
      nextErrors.title = `Keep the title under ${LIMITS.title} characters.`;
    }
    if (description.length > LIMITS.description) {
      nextErrors.description = `Keep the description under ${LIMITS.description} characters.`;
    }
    if (dueDate && !DATE_PATTERN.test(dueDate)) {
      nextErrors.dueDate = "Enter a valid target date.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("");
      focusFirstError(nextErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setFormError("");
    setErrors({});

    const payload = {
      title,
      description,
      priority: form.priority,
      dueDate: dueDate || null,
      completed: Boolean(task?.completed),
    };

    try {
      await onSave(payload, task || null);
    } catch (error) {
      if (!aliveRef.current) return;
      setFormError(
        error?.message || "Couldn't save the task. Please check your connection and try again."
      );
    } finally {
      submittingRef.current = false;
      if (aliveRef.current) setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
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
        aria-labelledby="task-modal-title"
        className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border border-line bg-[var(--dialog-bg)] shadow-[var(--shadow-modal)] backdrop-blur-2xl sm:max-h-[90vh] sm:rounded-[28px]"
      >
        <div
          className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-6"
          data-modal-reveal
        >
          <div className="flex items-start gap-3">
            <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_10px_22px_-10px_var(--accent-glow)]">
              {isEdit ? (
                <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Plus className="h-[18px] w-[18px]" strokeWidth={2.6} aria-hidden="true" />
              )}
            </span>
            <div>
              <h2
                id="task-modal-title"
                className="text-lg font-extrabold tracking-tight sm:text-xl"
              >
                {isEdit ? "Edit task" : "Create a new task"}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {isEdit
                  ? "Refine the details and keep your momentum."
                  : "Capture what matters — you can refine it later."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={submitting}
            className="icon-btn h-9 w-9 shrink-0"
            aria-label="Close dialog"
            title="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            {formError ? (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-high/25 bg-high/10 px-3.5 py-3 text-[13px] font-semibold leading-relaxed text-high"
                data-modal-reveal
                data-testid="task-form-error"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            ) : null}

            <div data-modal-reveal>
              <label htmlFor="task-title" className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink-soft">
                <span>
                  Task title <span className="text-high">*</span>
                </span>
                <span className="text-[10px] font-semibold tabular-nums text-muted">
                  {form.title.length}/{LIMITS.title}
                </span>
              </label>
              <input
                ref={titleRef}
                id="task-title"
                name="title"
                type="text"
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder="e.g. Prepare the quarterly roadmap"
                autoComplete="off"
                autoCapitalize="sentences"
                maxLength={LIMITS.title}
                required
                disabled={submitting}
                data-autofocus
                data-testid="task-title-input"
                aria-invalid={errors.title ? "true" : undefined}
                aria-describedby={errors.title ? "task-title-error" : undefined}
                className="field h-11"
              />
              {errors.title ? (
                <p
                  id="task-title-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-high"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="mt-4" data-modal-reveal>
              <label
                htmlFor="task-description"
                className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink-soft"
              >
                <span>Description</span>
                <span className="text-[10px] font-semibold tabular-nums text-muted">
                  {form.description.length}/{LIMITS.description}
                </span>
              </label>
              <textarea
                ref={descriptionRef}
                id="task-description"
                name="description"
                rows={3}
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                placeholder="Add context, notes, or a definition of done..."
                maxLength={LIMITS.description}
                disabled={submitting}
                data-testid="task-description-input"
                aria-invalid={errors.description ? "true" : undefined}
                aria-describedby={errors.description ? "task-description-error" : undefined}
                className="field min-h-[104px] resize-y py-3 leading-relaxed"
              />
              {errors.description ? (
                <p
                  id="task-description-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-high"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.description}
                </p>
              ) : null}
            </div>

            <fieldset className="mt-4" data-modal-reveal>
              <legend className="mb-1.5 text-xs font-bold text-ink-soft">Priority</legend>
              <div className="grid grid-cols-3 gap-2">
                {PRIORITIES.map((priority) => {
                  const meta = PRIORITY_META[priority];
                  const active = form.priority === priority;
                  return (
                    <label
                      key={priority}
                      className={cn(
                        "relative flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 py-3 text-[13px] font-bold transition-all duration-200 focus-within:ring-2 focus-within:ring-accent/40",
                        active
                          ? cn(meta.chipActiveClass, "shadow-[0_8px_20px_-14px_currentColor]")
                          : "border-line bg-input text-muted hover:border-line-strong hover:text-ink"
                      )}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={priority}
                        checked={active}
                        onChange={() => updateField("priority", priority)}
                        disabled={submitting}
                        className="sr-only"
                        data-priority-option={priority}
                      />
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          active ? meta.dotClass : "bg-muted/40"
                        )}
                        aria-hidden="true"
                      />
                      {priority}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-4" data-modal-reveal>
              <label
                htmlFor="task-due-date"
                className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink-soft"
              >
                <span>Target date</span>
                <span className="text-[10px] font-semibold text-muted">Optional</span>
              </label>
              <div className="relative">
                <CalendarDays
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  ref={dueDateRef}
                  id="task-due-date"
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={(event) => updateField("dueDate", event.target.value)}
                  disabled={submitting}
                  data-testid="task-date-input"
                  aria-invalid={errors.dueDate ? "true" : undefined}
                  aria-describedby={errors.dueDate ? "task-due-date-error" : undefined}
                  className="field h-11 pl-10"
                />
              </div>
              {errors.dueDate ? (
                <p
                  id="task-due-date-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-high"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.dueDate}
                </p>
              ) : null}
            </div>
          </div>

          <div
            className="flex flex-col-reverse gap-2.5 border-t border-line bg-surface px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-4 sm:flex-row sm:justify-end sm:px-6"
            data-modal-reveal
          >
            <button
              type="button"
              onClick={requestClose}
              disabled={submitting}
              className="btn-secondary w-full sm:w-auto"
              data-testid="task-cancel-button"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:min-w-[150px] sm:w-auto"
              data-testid="task-submit-button"
            >
              {submitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isEdit ? (
                <Save className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting
                ? isEdit
                  ? "Saving changes..."
                  : "Creating task..."
                : isEdit
                  ? "Save changes"
                  : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
