import { ObjectId } from "mongodb";
import { LIMITS, PRIORITIES } from "./constants";
import { ApiError } from "./api-errors";

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object, key);

function ensureObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(
      400,
      "INVALID_BODY",
      "Request body must be a JSON object.",
    );
  }
}

function validateTitle(value) {
  if (typeof value !== "string") {
    throw new ApiError(400, "INVALID_TITLE", "Task title must be text.");
  }
  const title = value.trim().replace(/\s+/g, " ");
  if (!title) {
    throw new ApiError(400, "TITLE_REQUIRED", "Task title is required.");
  }
  if (title.length > LIMITS.title) {
    throw new ApiError(
      400,
      "TITLE_TOO_LONG",
      `Task title must be ${LIMITS.title} characters or fewer.`,
    );
  }
  return title;
}

function validateDescription(value) {
  if (value === null || value === undefined) return "";
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      "INVALID_DESCRIPTION",
      "Description must be text.",
    );
  }
  const description = value.replace(/\r\n/g, "\n").trim();
  if (description.length > LIMITS.description) {
    throw new ApiError(
      400,
      "DESCRIPTION_TOO_LONG",
      `Description must be ${LIMITS.description} characters or fewer.`,
    );
  }
  return description;
}

function validatePriority(value) {
  if (typeof value !== "string" || !PRIORITIES.includes(value)) {
    throw new ApiError(
      400,
      "INVALID_PRIORITY",
      "Priority must be High, Medium, or Low.",
    );
  }
  return value;
}

function validateCompleted(value) {
  if (typeof value !== "boolean") {
    throw new ApiError(
      400,
      "INVALID_COMPLETED",
      "Completed must be true or false.",
    );
  }
  return value;
}

function validateDueDate(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      "INVALID_DUE_DATE",
      "Due date must use the YYYY-MM-DD format.",
    );
  }
  const dueDate = value.trim();
  if (!dueDate) return null;

  const match = DATE_RE.exec(dueDate);
  if (!match) {
    throw new ApiError(
      400,
      "INVALID_DUE_DATE",
      "Due date must use the YYYY-MM-DD format.",
    );
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new ApiError(400, "INVALID_DUE_DATE", "Due date is not a real date.");
  }
  return dueDate;
}

/**
 * Validates and normalizes a task payload for create or partial update.
 */
export function parseTaskInput(body, { partial = false } = {}) {
  ensureObject(body);
  const data = {};

  if (hasOwn(body, "title")) {
    data.title = validateTitle(body.title);
  } else if (!partial) {
    throw new ApiError(400, "TITLE_REQUIRED", "Task title is required.");
  }

  if (hasOwn(body, "description")) {
    data.description = validateDescription(body.description);
  } else if (!partial) {
    data.description = "";
  }

  if (hasOwn(body, "priority")) {
    data.priority = validatePriority(body.priority);
  } else if (!partial) {
    data.priority = "Medium";
  }

  if (hasOwn(body, "completed")) {
    data.completed = validateCompleted(body.completed);
  } else if (!partial) {
    data.completed = false;
  }

  if (hasOwn(body, "dueDate")) {
    data.dueDate = validateDueDate(body.dueDate);
  } else if (!partial) {
    data.dueDate = null;
  }

  if (partial && Object.keys(data).length === 0) {
    throw new ApiError(
      400,
      "NO_CHANGES",
      "Provide at least one field to update.",
    );
  }

  return data;
}

export function parseTaskId(id) {
  if (typeof id !== "string" || !OBJECT_ID_RE.test(id)) {
    throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
  }
  return new ObjectId(id);
}
