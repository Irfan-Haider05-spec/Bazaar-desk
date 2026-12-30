import { query } from "@/lib/db";
import { pageOf, route } from "@/lib/http";
import { requireUser } from "@/lib/session";

export const GET = route(async (req) => {
  await requireUser();
  const { page, limit, offset } = pageOf(req);
  const users = await query("select u.id, u.name, u.email, u.phone, u.role, s.name as shop, u.created_at from users u left join shops s on s.id = u.shop_id order by u.id desc limit $1 offset $2", [limit, offset]);
  const [{ total }] = await query<{ total: number }>("select count(*)::int as total from users");
  return Response.json({ data: users, page, limit, total });
});
