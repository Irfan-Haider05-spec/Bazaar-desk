import { query } from "@/lib/db";
import { route } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  await query("select 1");
  return Response.json({ status: "ok" });
});
