import { DatabaseConfigError } from "./mongodb";

export const MAX_JSON_BODY_BYTES = 20_000;

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function readJsonBody(request) {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_JSON_BODY_BYTES) {
    throw new ApiError(
      413,
      "BODY_TOO_LARGE",
      "Request body is too large.",
    );
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    throw new ApiError(400, "INVALID_BODY", "Request body could not be read.");
  }

  if (Buffer.byteLength(raw, "utf8") > MAX_JSON_BODY_BYTES) {
    throw new ApiError(413, "BODY_TOO_LARGE", "Request body is too large.");
  }

  if (!raw.trim()) {
    throw new ApiError(400, "INVALID_BODY", "Request body is required.");
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new ApiError(
      400,
      "INVALID_JSON",
      "Request body must be valid JSON.",
    );
  }
}

const DATABASE_ERROR_NAMES = new Set([
  "MongoServerSelectionError",
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoAuthenticationError",
  "MongoParseError",
  "MongoTopologyClosedError",
  "MongoServerError",
  "MongoNotConnectedError",
]);

/**
 * Converts internal errors into safe, structured API responses.
 * Database details and connection strings are never returned to clients.
 */
export function handleApiError(error, context) {
  if (error instanceof ApiError) {
    return jsonResponse(
      { ok: false, error: { code: error.code, message: error.message } },
      error.status,
    );
  }

  if (error instanceof DatabaseConfigError) {
    return jsonResponse(
      {
        ok: false,
        error: {
          code: "MONGODB_NOT_CONFIGURED",
          message:
            "MongoDB is not connected. Add MONGODB_URI to the app environment, redeploy, and try again.",
        },
      },
      503,
    );
  }

  if (DATABASE_ERROR_NAMES.has(error?.name)) {
    console.error(
      `[${context}] MongoDB error: ${error.name} (code ${error.code ?? "n/a"})`,
    );
    return jsonResponse(
      {
        ok: false,
        error: {
          code: "DATABASE_UNAVAILABLE",
          message:
            "TaskFlow couldn't reach MongoDB. Check the connection string and database network access, then try again.",
        },
      },
      503,
    );
  }

  console.error(
    `[${context}] Unexpected error: ${error?.name || "Error"}${error?.code ? ` (code ${error.code})` : ""}`,
  );
  return jsonResponse(
    {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Something went wrong on our side. Please try again.",
      },
    },
    500,
  );
}
