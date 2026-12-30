"use client";

import { Sparkles } from "lucide-react";
import ProgressRing from "./ProgressRing";
import { PRIORITIES, PRIORITY_META } from "@/lib/constants";

function completionHeadline(stats) {
  if (stats.total === 0) return "No tasks yet";
  if (stats.active === 0) return "All caught up";
  if (stats.completed === 0) return "Ready when you are";
  return `${stats.completed} of ${stats.total} completed`;
}

export default function InsightsPanel({ stats }) {
  const openShare = stats.total ? (stats.active / stats.total) * 100 : 0;
  const doneShare = stats.total ? (stats.completed / stats.total) * 100 : 0;

  return (
    <div className="glass rounded-3xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Insights
        </p>
        <span className="rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
          Live
        </span>
      </div>

      <div className="mt-6 flex flex-col items-center text-center">
        <ProgressRing value={stats.completionRate} size={132} stroke={10} />
        <p className="mt-4 text-sm font-bold text-ink">{completionHeadline(stats)}</p>
        <p className="mt-1 text-xs font-medium text-muted">Completion across all tasks</p>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-medium">Open · {stats.active}</span>
          <span className="text-low">Completed · {stats.completed}</span>
        </div>
        <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line">
          {stats.total > 0 ? (
            <>
              <div
                className="bg-medium/80 transition-[width] duration-700 ease-out"
                style={{ width: `${openShare}%` }}
              />
              <div
                className="bg-low transition-[width] duration-700 ease-out"
                style={{ width: `${doneShare}%` }}
              />
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
          Priority mix
        </p>

        {stats.total === 0 ? (
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Add your first task to see how your workload is distributed.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {PRIORITIES.map((priority) => {
              const meta = PRIORITY_META[priority];
              const count = stats.priorities?.[priority] ?? 0;
              const share = Math.round((count / stats.total) * 100);
              return (
                <div key={priority}>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-2 font-bold text-ink-soft">
                      <span
                        className={`h-2 w-2 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      {priority}
                    </span>
                    <span className="font-semibold tabular-nums text-muted">
                      {count} {count === 1 ? "task" : "tasks"} · {share}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line">
                    <div
                      className={`h-full rounded-full ${meta.barClass} transition-[width] duration-700 ease-out`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <p className="mt-6 rounded-2xl border border-line bg-input px-4 py-3 text-xs leading-relaxed text-muted">
        <span className="font-bold text-ink-soft">Tip:</span> Completing a task moves it out of
        your open queue and grows your progress ring.
      </p>
    </div>
  );
}
