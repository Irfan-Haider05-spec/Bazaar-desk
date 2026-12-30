import { query } from "@/lib/db";
import { HttpError, route, toId } from "@/lib/http";

const cell = (v: unknown) => { const s = String(v ?? ""); return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`; };

/** The orders of a shop as a CSV file */
export const GET = route(async (req) => {
  const shop = req.nextUrl.searchParams.get("shop");
  if (!shop) throw new HttpError(400, "Choose a shop");
  const rows = await query<Record<string, unknown>>(
    `select o.id, c.name, c.phone, o.status, o.total, o.created_at::date::text as day from orders o join customers c on c.id = o.customer_id where o.shop_id = $1 order by o.id`, [toId(shop)]);
  const csv = [["Order", "Customer", "Phone", "Status", "Total", "Date"], ...rows.map((r) => Object.values(r))].map((r) => r.map(cell).join(",")).join("\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="orders.csv"' } });
});
