"use client";

import { Database, ExternalLink, RotateCw } from "lucide-react";

const STEPS = [
  {
    title: "Create a MongoDB cluster",
    body: "Use MongoDB Atlas or any MongoDB instance and create a database user with read/write access.",
  },
  {
    title: "Add MONGODB_URI to Settings",
    body: "Open Settings → Environment variables on AppJet and paste the connection string. Optionally set MONGODB_DB (defaults to taskflow).",
  },
  {
    title: "Allow access and redeploy",
    body: "Make sure your MongoDB host accepts connections from this app, then redeploy and press Retry connection.",
  },
];

export default function SetupPanel({ onRetry, retrying = false }) {
  return (
    <section
      className="glass relative overflow-hidden rounded-3xl p-6 sm:p-9"
      aria-labelledby="setup-title"
      data-testid="setup-panel"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-accent-2/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,350px)] lg:items-start">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Database setup
          </span>
          <h2
            id="setup-title"
            className="mt-5 text-2xl font-extrabold leading-tight tracking-tight sm:text-[2rem]"
          >
            Connect MongoDB to bring <span className="gradient-text">TaskFlow</span> online.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            TaskFlow stores every task in a real MongoDB collection — no dummy data and no
            in-memory shortcuts. Add your connection string once and the workspace unlocks.
          </p>

          <ol className="mt-7 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="brand-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-[0_10px_22px_-10px_var(--accent-glow)]">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{step.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="btn-primary"
              data-testid="retry-connection"
            >
              <RotateCw
                className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {retrying ? "Checking connection..." : "Retry connection"}
            </button>
            <a
              href="https://www.mongodb.com/products/platform/atlas-database"
              target="_blank"
              rel="noreferrer noopener"
              className="btn-secondary"
            >
              MongoDB Atlas
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-input p-5 font-mono text-xs">
          <div className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
            <span className="h-2 w-2 rounded-full bg-high/70" aria-hidden="true" />
            Environment variables
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
            <code>
              <span className="text-accent">MONGODB_URI</span>
              <span className="text-muted">=</span>
              <span className="text-low">
                &quot;mongodb+srv://user:pass@cluster.mongodb.net/taskflow&quot;
              </span>
              {"\n"}
              <span className="text-accent">MONGODB_DB</span>
              <span className="text-muted">=</span>
              <span className="text-low">&quot;taskflow&quot;</span>
            </code>
          </pre>
          <p className="mt-5 border-t border-line pt-4 font-sans text-[11px] leading-relaxed text-muted">
            The connection string is read on the server at runtime and is never exposed to
            the browser.
          </p>
        </div>
      </div>
    </section>
  );
}
