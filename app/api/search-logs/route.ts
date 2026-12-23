import { query } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(req: Request) {
  const { id, e2e } = await req.json();
  await query(
    "UPDATE search_logs SET latency_e2e_ms = $1 WHERE id = $2 AND latency_e2e_ms IS NULL",
    [e2e, id]
  );
  return Response.json({ ok: true });
}