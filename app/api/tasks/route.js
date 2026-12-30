import { getTasksCollection } from "@/lib/mongodb";
import { handleApiError, jsonResponse, readJsonBody } from "@/lib/api-errors";
import { parseTaskInput } from "@/lib/task-validation";
import { createTask, listTasks } from "@/lib/task-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const collection = await getTasksCollection();

    const result = await listTasks(collection, {
      q: searchParams.get("q") || "",
      status: searchParams.get("status") || "all",
      priority: searchParams.get("priority") || "all",
      sort: searchParams.get("sort") || "newest",
    });

    return jsonResponse({ ok: true, ...result });
  } catch (error) {
    return handleApiError(error, "GET /api/tasks");
  }
}

export async function POST(request) {
  try {
    const body = await readJsonBody(request);
    const input = parseTaskInput(body);
    const collection = await getTasksCollection();
    const task = await createTask(collection, input);

    return jsonResponse({ ok: true, task }, 201);
  } catch (error) {
    return handleApiError(error, "POST /api/tasks");
  }
}
