import { query } from "@/lib/db";
import { route } from "@/lib/http";
import { requireSeller } from "@/lib/session";

export const GET = route(async () => {
  const { shopId } = await requireSeller();
  const [sales] = await query("select coalesce(sum(total), 0)::int as sales, count(*)::int as orders from orders where shop_id = $1 and created_at >= date_trunc('month', now())", [shopId]);
  const [stock] = await query("select count(*)::int as products, count(*) filter (where stock < 5)::int as low from products where shop_id = $1", [shopId]);
  const [customers] = await query("select count(*)::int as customers from customers where shop_id = $1", [shopId]);
  return Response.json({ summary: { ...sales, ...stock, ...customers } });
});
