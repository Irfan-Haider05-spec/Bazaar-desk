import { query } from "@/lib/db";
import { body, HttpError, route } from "@/lib/http";
import { requireSeller } from "@/lib/session";

export const GET = route(async () => {
  const { shopId } = await requireSeller();
  const customers = await query("select id, name, phone, email, city, created_at from customers where shop_id = $1 order by name", [shopId]);
  return Response.json({ data: customers });
});

export const POST = route(async (req) => {
  const { shopId } = await requireSeller();
  const { name, phone, email, city } = await body<{ name: string; phone: string; email: string; city: string }>(req);
  if (!name?.trim() || !phone?.trim()) throw new HttpError(400, "Give a name and a phone number");
  const [customer] = await query("insert into customers (shop_id, name, phone, email, city) values ($1, $2, $3, $4, $5) returning id",
    [shopId, name.trim().slice(0, 80), phone.trim().slice(0, 30), email?.trim() || null, city?.trim() || null]);
  return Response.json({ customer }, { status: 201 });
});
