import { getTaskStore } from "@/lib/task-store";
import { handleApiError, jsonResponse, readJsonBody } from "@/lib/api-errors";
import { parseTaskInput } from "@/lib/task-validation";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const store = await getTaskStore();

    const result = await store.listTasks({
      q: searchParams.get("q") || "",
      status: searchParams.get("status") || "all",
      priority: searchParams.get("priority") || "all",
      sort: searchParams.get("sort") || "newest",
    });

    return jsonResponse({ ok: true, mode: store.mode, ...result });
  } catch (error) {
    return handleApiError(error, "GET /api/tasks");
  }
}

export async function POST(request) {
  try {
    const body = await readJsonBody(request);
    const input = parseTaskInput(body);
    const store = await getTaskStore();
    const task = await store.createTask(input);

    return jsonResponse({ ok: true, mode: store.mode, task }, 201);
  } catch (error) {
    return handleApiError(error, "POST /api/tasks");
  }
}
