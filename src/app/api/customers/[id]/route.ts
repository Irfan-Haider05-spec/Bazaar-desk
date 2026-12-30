import { query } from "@/lib/db";
import { HttpError, route, toId } from "@/lib/http";
import { requireSeller } from "@/lib/session";

type Params = { id: string };

export const GET = route<Params>(async (_req, { id }) => {
  const { shopId } = await requireSeller();
  const [customer] = await query("select id, name, phone, email, city, created_at from customers where id = $1 and shop_id = $2", [toId(id), shopId]);
  if (!customer) throw new HttpError(404, "Not found");
  return Response.json({ customer });
});

export const DELETE = route<Params>(async (_req, { id }) => {
  const customerId = toId(id);
  const [used] = await query("select id from orders where customer_id = $1 limit 1", [customerId]);
  if (used) throw new HttpError(409, "This customer has orders");
  const [gone] = await query("delete from customers where id = $1 returning id", [customerId]);
  if (!gone) throw new HttpError(404, "Not found");
  return Response.json({ ok: true });
});
