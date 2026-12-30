import { getTasksCollection } from "./mongodb";
import {
  createTask,
  deleteTask,
  getTaskStats,
  listTasks,
  updateTask,
} from "./task-repository";
import { createDemoStore } from "./demo-store";

export function isDemoMode() {
  return !process.env.MONGODB_URI?.trim();
}

/**
 * Returns a bound task store for the active persistence mode.
 * - MongoDB when MONGODB_URI is configured (production persistence).
 * - In-memory demo store when it is absent, so the app stays usable.
 */
export async function getTaskStore() {
  if (isDemoMode()) {
    return createDemoStore();
  }

  const collection = await getTasksCollection();

  return {
    mode: "mongodb",
    getTaskStats: () => getTaskStats(collection),
    listTasks: (query) => listTasks(collection, query),
    createTask: (input) => createTask(collection, input),
    updateTask: (objectId, changes) => updateTask(collection, objectId, changes),
    deleteTask: (objectId) => deleteTask(collection, objectId),
  };
}
