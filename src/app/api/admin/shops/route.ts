import { query } from "@/lib/db";
import { pageOf, route } from "@/lib/http";
import { requireAdmin } from "@/lib/session";

export const GET = route(async (req) => {
  await requireAdmin();
  const { page, limit, offset } = pageOf(req);
  const shops = await query(
    `select s.id, s.name, s.city, s.created_at, count(o.id)::int as orders from shops s left join orders o on o.shop_id = s.id
     group by s.id order by s.id desc limit $1 offset $2`, [limit, offset]);
  const [{ total }] = await query<{ total: number }>("select count(*)::int as total from shops");
  return Response.json({ data: shops, page, limit, total });
});
