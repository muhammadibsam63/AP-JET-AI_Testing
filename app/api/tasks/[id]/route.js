import { getTasksCollection } from "@/lib/mongodb";
import { handleApiError, jsonResponse, readJsonBody } from "@/lib/api-errors";
import { parseTaskId, parseTaskInput } from "@/lib/task-validation";
import { deleteTask, updateTask } from "@/lib/task-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const objectId = parseTaskId(id);
    const body = await readJsonBody(request);
    const changes = parseTaskInput(body, { partial: true });
    const collection = await getTasksCollection();
    const task = await updateTask(collection, objectId, changes);

    return jsonResponse({ ok: true, task });
  } catch (error) {
    return handleApiError(error, "PATCH /api/tasks/[id]");
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const objectId = parseTaskId(id);
    const collection = await getTasksCollection();
    const deletedId = await deleteTask(collection, objectId);

    return jsonResponse({ ok: true, id: deletedId });
  } catch (error) {
    return handleApiError(error, "DELETE /api/tasks/[id]");
  }
}
