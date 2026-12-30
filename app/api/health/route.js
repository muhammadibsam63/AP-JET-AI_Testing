import { DatabaseConfigError, getTasksCollection } from "@/lib/mongodb";
import { jsonResponse } from "@/lib/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getTasksCollection();
    return jsonResponse({ ok: true, database: "connected" });
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return jsonResponse({ ok: false, database: "unconfigured" }, 503);
    }
    console.error(`[GET /api/health] Database error: ${error?.name || "Error"}`);
    return jsonResponse({ ok: false, database: "unavailable" }, 503);
  }
}
