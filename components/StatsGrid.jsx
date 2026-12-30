"use client";

import { CheckCircle2, Flame, ListTodo, Timer } from "lucide-react";

const TONES = {
  accent: {
    tile: "bg-accent/10 text-accent",
    glow: "bg-accent/25",
    icon: ListTodo,
  },
  medium: {
    tile: "bg-medium/10 text-medium",
    glow: "bg-medium/20",
    icon: Timer,
  },
  low: {
    tile: "bg-low/10 text-low",
    glow: "bg-low/20",
    icon: CheckCircle2,
  },
  high: {
    tile: "bg-high/10 text-high",
    glow: "bg-high/20",
    icon: Flame,
  },
};

const CARDS = [
  {
    key: "total",
    label: "Total tasks",
    tone: "accent",
    getValue: (stats) => stats.total,
    getHint: () => "Across your workspace",
  },
  {
    key: "active",
    label: "Active tasks",
    tone: "medium",
    getValue: (stats) => stats.active,
    getHint: (stats) =>
      stats.active === 0 ? "Your queue is clear" : "Open tasks to finish",
  },
  {
    key: "completed",
    label: "Completed",
    tone: "low",
    getValue: (stats) => stats.completed,
    getHint: (stats) => `${stats.completionRate}% completion rate`,
  },
  {
    key: "high",
    label: "High priority",
    tone: "high",
    getValue: (stats) => stats.highPriority,
    getHint: (stats) =>
      stats.highPriority === 0 ? "No urgent tasks open" : "Open tasks needing focus",
  },
];

export default function StatsGrid({ stats, loading }) {
  if (loading) {
    return (
      <section aria-label="Task statistics" aria-busy="true">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
          {CARDS.map((card) => (
            <div key={card.key} className="skeleton h-[150px]" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Task statistics">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {CARDS.map((card) => {
          const tone = TONES[card.tone];
          const Icon = tone.icon;
          const value = card.getValue(stats);
          return (
            <article
              key={card.key}
              data-stat={card.key}
              className="stat-card glass glass-lift relative min-h-[150px] overflow-hidden rounded-3xl p-5"
            >
              <div
                className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full blur-2xl ${tone.glow}`}
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                  {card.label}
                </p>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone.tile}`}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="relative mt-4">
                <p className="text-[2rem] font-extrabold leading-none tracking-tight tabular-nums">
                  {value}
                </p>
                <p className="mt-2.5 text-xs font-medium text-muted">{card.getHint(stats)}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
