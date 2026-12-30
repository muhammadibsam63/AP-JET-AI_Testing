# TaskFlow — Smart Task Manager

A premium, database-backed task manager built with **Next.js (App Router, JavaScript)**, **Tailwind CSS v4**, **MongoDB**, **GSAP** and **Lucide** icons.

## Features

- Create, edit, complete/reopen and delete tasks with real persistence in MongoDB
- High / Medium / Low priorities with color-coded badges, filters, and priority-first sorting
- Debounced search across task titles and descriptions
- Status filters (All / Active / Completed), sorting, and one-click filter reset
- Live dashboard statistics: total, active, completed, open high-priority tasks, completion rate, and priority mix
- Dark (default) and light themes with persistence in `localStorage`
- Premium glassmorphism UI, ambient gradients, responsive sidebar/drawer, mobile-first cards
- GSAP entrance animations for stats, task lists and the task dialog, with reduced-motion support
- Accessible dialogs: focus trap, Escape to close, scroll lock, focus restore, validation errors
- Toast notifications, loading skeletons, empty states, and MongoDB connection diagnostics

## Tech stack

- Next.js 16 (App Router, Route Handlers)
- React 19
- JavaScript (no TypeScript)
- Tailwind CSS v4 (`@tailwindcss/postcss`)
- MongoDB Node.js driver 8
- GSAP 3
- Lucide React icons
- Manrope variable font via Fontsource

## Getting started

### Prerequisites

- Node.js **>= 22.24** (required by the MongoDB driver; Node 24/26 LTS recommended)
- A MongoDB database (Atlas or self-hosted)

### Environment variables

Copy `.env.example` to `.env.local` for local development, or add variables in **AppJet Settings → Environment variables** for the deployed app:

```bash
MONGODB_URI="mongodb+srv://user:password@cluster.example.mongodb.net/taskflow"
MONGODB_DB="taskflow" # optional, defaults to taskflow
```

The app never exposes `MONGODB_URI` to the browser. If it is missing, the UI shows a setup panel with connection instructions instead of breaking.

### Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production

```bash
npm run build
npm run start
```

The deployed app listens on `process.env.PORT` via `next start`. The Docker image uses `node:26-alpine` and runs as a non-root user.

## API

All responses are JSON with `Cache-Control: no-store`.

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | List tasks and workspace stats. Query: `q`, `status=all\|active\|completed`, `priority=all\|High\|Medium\|Low`, `sort=newest\|oldest\|priority` |
| `POST` | `/api/tasks` | Create a task (`title` required; optional `description`, `priority`, `dueDate`, `completed`) |
| `PATCH` | `/api/tasks/:id` | Partially update a task (title, description, priority, completed, dueDate) |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/health` | Health check including database configuration status |

Successful task list response:

```json
{
  "ok": true,
  "tasks": [],
  "stats": {
    "total": 0,
    "active": 0,
    "completed": 0,
    "highPriority": 0,
    "completionRate": 0,
    "priorities": { "High": 0, "Medium": 0, "Low": 0 }
  }
}
```

Errors use `{ "ok": false, "error": { "code": "...", "message": "..." } }`. Database misconfiguration returns HTTP 503 with code `MONGODB_NOT_CONFIGURED`; unreachable databases return `DATABASE_UNAVAILABLE`.

## Project structure

```
app/
  api/health/route.js        Health endpoint
  api/tasks/route.js         GET + POST tasks
  api/tasks/[id]/route.js    PATCH + DELETE task
  globals.css                Design tokens, glass/button/field styles, animations
  layout.js                  Root layout, metadata, theme boot script
  page.js                    Server entry rendering the dashboard
components/
  DashboardClient.jsx        Client state, data fetching, CRUD orchestration, GSAP
  Sidebar.jsx                Desktop sidebar + mobile drawer with views and stats
  StatsGrid.jsx              Four live statistic cards
  TaskToolbar.jsx            Search, status tabs, priority filter, sort, refresh
  TaskCard.jsx               Task item with completion toggle, edit, delete
  InsightsPanel.jsx          Completion ring, open/completed split, priority mix
  TaskModal.jsx              Accessible create/edit dialog
  ConfirmDialog.jsx          Delete confirmation dialog
  EmptyState.jsx             Empty workspace and empty filter states
  SetupPanel.jsx             MongoDB setup guidance when unconfigured
  ThemeToggle.jsx            Dark/light theme switch
  ToastRegion.jsx            Toast notifications
  ProgressRing.jsx           SVG progress ring
hooks/useDialog.js           Focus trap, scroll lock, Escape handling
lib/
  mongodb.js                 Cached MongoClient and collection accessor
  task-validation.js         Input, query and ObjectId validation
  task-repository.js         MongoDB queries, stats aggregation, mutations
  api-errors.js              Safe error serialization
  constants.js               Shared priorities, limits, metadata
  ui.js, motion.js           Formatting and reduced-motion helpers
```

## Notes

- No dummy data: the dashboard renders only tasks returned by MongoDB.
- Every task mutation writes to MongoDB and refreshes both the list and aggregated stats.
- Query strings and task IDs are validated server-side; regex characters in search are escaped, and MongoDB errors are returned without leaking connection details.
