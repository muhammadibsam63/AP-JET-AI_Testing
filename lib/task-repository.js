import { LIMITS, PRIORITIES, SORT_OPTIONS, STATUS_FILTERS } from "./constants";
import { ApiError } from "./api-errors";

export const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function serializeTask(task) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    completed: Boolean(task.completed),
    dueDate: task.dueDate || null,
    createdAt: toIso(task.createdAt),
    updatedAt: toIso(task.updatedAt),
  };
}

export function normalizeQuery(rawQuery = {}) {
  const q =
    typeof rawQuery.q === "string"
      ? rawQuery.q.trim().slice(0, LIMITS.search)
      : "";
  const status = STATUS_FILTERS.includes(rawQuery.status)
    ? rawQuery.status
    : "all";
  const priority = PRIORITIES.includes(rawQuery.priority)
    ? rawQuery.priority
    : "all";
  const sort = SORT_OPTIONS.includes(rawQuery.sort) ? rawQuery.sort : "newest";
  return { q, status, priority, sort };
}

function buildMatch({ q, status, priority }) {
  const match = {};

  if (status === "active") match.completed = { $ne: true };
  if (status === "completed") match.completed = true;
  if (priority !== "all") match.priority = priority;

  if (q) {
    const safe = escapeRegex(q);
    match.$or = [
      { title: { $regex: safe, $options: "i" } },
      { description: { $regex: safe, $options: "i" } },
    ];
  }

  return match;
}

export async function getTaskStats(collection) {
  const rows = await collection
    .aggregate([
      {
        $facet: {
          total: [{ $count: "count" }],
          completed: [
            { $match: { completed: true } },
            { $count: "count" },
          ],
          highPriority: [
            {
              $match: {
                completed: { $ne: true },
                priority: "High",
              },
            },
            { $count: "count" },
          ],
          priorities: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
        },
      },
    ])
    .toArray();

  const row = rows[0] || {};
  const total = row.total?.[0]?.count ?? 0;
  const completed = row.completed?.[0]?.count ?? 0;
  const highPriority = row.highPriority?.[0]?.count ?? 0;

  const priorities = { High: 0, Medium: 0, Low: 0 };
  for (const entry of row.priorities || []) {
    if (entry?._id in priorities) priorities[entry._id] = entry.count;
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

export async function listTasks(collection, rawQuery) {
  const query = normalizeQuery(rawQuery);
  const match = buildMatch(query);

  let listPromise;
  if (query.sort === "priority") {
    listPromise = collection
      .aggregate([
        { $match: match },
        {
          $addFields: {
            _priorityRank: {
              $switch: {
                branches: PRIORITIES.map((priority) => ({
                  case: { $eq: ["$priority", priority] },
                  then: PRIORITY_RANK[priority],
                })),
                default: 0,
              },
            },
          },
        },
        { $sort: { _priorityRank: -1, createdAt: -1, _id: -1 } },
        { $project: { _priorityRank: 0 } },
      ])
      .toArray();
  } else {
    const direction = query.sort === "oldest" ? 1 : -1;
    listPromise = collection
      .find(match)
      .sort({ createdAt: direction, _id: direction })
      .toArray();
  }

  const [documents, stats] = await Promise.all([
    listPromise,
    getTaskStats(collection),
  ]);

  return {
    tasks: documents.map(serializeTask),
    stats,
    filters: query,
  };
}

export async function createTask(collection, input) {
  const now = new Date();
  const document = {
    title: input.title,
    description: input.description ?? "",
    priority: input.priority ?? "Medium",
    completed: input.completed ?? false,
    dueDate: input.dueDate ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(document);
  return serializeTask({ ...document, _id: result.insertedId });
}

export async function updateTask(collection, objectId, changes) {
  const result = await collection.updateOne(
    { _id: objectId },
    { $set: { ...changes, updatedAt: new Date() } },
  );

  if (result.matchedCount === 0) {
    throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
  }

  const updated = await collection.findOne({ _id: objectId });
  if (!updated) {
    throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
  }

  return serializeTask(updated);
}

export async function deleteTask(collection, objectId) {
  const result = await collection.deleteOne({ _id: objectId });
  if (result.deletedCount === 0) {
    throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
  }
  return objectId.toString();
}
