import { query } from "@/lib/db";
import { body, HttpError, route } from "@/lib/http";
import { requireUser } from "@/lib/session";

export const GET = route(async () => {
  const session = await requireUser();
  const [user] = await query("select u.*, s.name as shop_name from users u left join shops s on s.id = u.shop_id where u.id = $1", [session.userId]);
  if (!user) throw new HttpError(401, "Please sign in");
  return Response.json({ user });
});

export const PATCH = route(async (req) => {
  const session = await requireUser();
  const { name, phone } = await body<{ name: string; phone: string }>(req);
  if (!name?.trim()) throw new HttpError(400, "Give your name");
  await query("update users set name = $2, phone = $3 where id = $1", [session.userId, name.trim().slice(0, 80), phone?.trim().slice(0, 30) || null]);
  return Response.json({ ok: true });
});
