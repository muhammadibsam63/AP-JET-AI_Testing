import { getTaskStore } from "@/lib/task-store";
import { jsonResponse } from "@/lib/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await getTaskStore();
    return jsonResponse({
      ok: true,
      mode: store.mode,
      database: store.mode === "mongodb" ? "connected" : "demo",
    });
  } catch (error) {
    console.error(`[GET /api/health] Database error: ${error?.name || "Error"}`);
    return jsonResponse({ ok: false, database: "unavailable" }, 503);
  }
}
