import { randomBytes } from "node:crypto";
import { ApiError } from "./api-errors";
import { PRIORITIES } from "./constants";
import { PRIORITY_RANK, normalizeQuery, serializeTask } from "./task-repository";

const globalForDemo = globalThis;

function getState() {
  if (!globalForDemo.__taskflowDemoStore) {
    globalForDemo.__taskflowDemoStore = { tasks: [] };
  }
  return globalForDemo.__taskflowDemoStore;
}

function timestamp(task) {
  const value = task.createdAt instanceof Date ? task.createdAt : new Date(task.createdAt);
  return Number.isNaN(value.getTime()) ? 0 : value.getTime();
}

function compareTasks(a, b, sort) {
  if (sort === "priority") {
    const rank =
      (PRIORITY_RANK[b.priority] ?? 0) - (PRIORITY_RANK[a.priority] ?? 0);
    if (rank !== 0) return rank;
    return (
      timestamp(b) - timestamp(a) ||
      String(b._id).localeCompare(String(a._id))
    );
  }

  const direction = sort === "oldest" ? 1 : -1;
  const time = timestamp(a) - timestamp(b);
  if (time !== 0) return time * direction;
  return String(a._id).localeCompare(String(b._id)) * direction;
}

function computeStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed === true).length;
  const highPriority = tasks.filter(
    (task) => task.completed !== true && task.priority === "High"
  ).length;
  const priorities = { High: 0, Medium: 0, Low: 0 };
  for (const task of tasks) {
    if (PRIORITIES.includes(task.priority)) priorities[task.priority] += 1;
  }

  return {
    total,
    active: Math.max(total - completed, 0),
    completed,
    highPriority,
    completionRate: total ? Math.round((completed / total) * 100) : 0,
    priorities,
  };
}

/**
 * In-memory fallback used only when MONGODB_URI is not configured.
 * State lives on globalThis so every API route in the Node server shares it,
 * and resets whenever the server process restarts.
 */
export function createDemoStore() {
  const state = getState();

  return {
    mode: "demo",

    async listTasks(rawQuery = {}) {
      const query = normalizeQuery(rawQuery);
      const term = query.q.toLowerCase();

      const tasks = state.tasks
        .filter((task) => {
          if (query.status === "active" && task.completed === true) return false;
          if (query.status === "completed" && task.completed !== true) return false;
          if (query.priority !== "all" && task.priority !== query.priority) {
            return false;
          }
          if (term) {
            const haystack = `${task.title} ${task.description || ""}`.toLowerCase();
            if (!haystack.includes(term)) return false;
          }
          return true;
        })
        .slice()
        .sort((a, b) => compareTasks(a, b, query.sort));

      return {
        tasks: tasks.map(serializeTask),
        stats: computeStats(state.tasks),
        filters: query,
      };
    },

    async getTaskStats() {
      return computeStats(state.tasks);
    },

    async createTask(input) {
      const now = new Date();
      const document = {
        _id: randomBytes(12).toString("hex"),
        title: input.title,
        description: input.description ?? "",
        priority: input.priority ?? "Medium",
        completed: input.completed ?? false,
        dueDate: input.dueDate ?? null,
        createdAt: now,
        updatedAt: now,
      };
      state.tasks.push(document);
      return serializeTask(document);
    },

    async updateTask(objectId, changes) {
      const id = objectId.toString();
      const task = state.tasks.find((item) => String(item._id) === id);
      if (!task) {
        throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
      }
      Object.assign(task, changes, { updatedAt: new Date() });
      return serializeTask(task);
    },

    async deleteTask(objectId) {
      const id = objectId.toString();
      const index = state.tasks.findIndex((item) => String(item._id) === id);
      if (index === -1) {
        throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
      }
      state.tasks.splice(index, 1);
      return id;
    },
  };
}
