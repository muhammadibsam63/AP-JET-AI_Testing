import { getTaskStore } from "@/lib/task-store";
import { handleApiError, jsonResponse, readJsonBody } from "@/lib/api-errors";
import { parseTaskId, parseTaskInput } from "@/lib/task-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const objectId = parseTaskId(id);
    const body = await readJsonBody(request);
    const changes = parseTaskInput(body, { partial: true });
    const store = await getTaskStore();
    const task = await store.updateTask(objectId, changes);

    return jsonResponse({ ok: true, mode: store.mode, task });
  } catch (error) {
    return handleApiError(error, "PATCH /api/tasks/[id]");
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const objectId = parseTaskId(id);
    const store = await getTaskStore();
    const deletedId = await store.deleteTask(objectId);

    return jsonResponse({ ok: true, mode: store.mode, id: deletedId });
  } catch (error) {
    return handleApiError(error, "DELETE /api/tasks/[id]");
  }
}
