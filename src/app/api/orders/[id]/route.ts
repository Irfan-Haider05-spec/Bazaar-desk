import { query } from "@/lib/db";
import { body, HttpError, route, toId } from "@/lib/http";
import { requireSeller } from "@/lib/session";

type Params = { id: string };
const STATUSES = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];

export const GET = route<Params>(async (_req, { id }) => {
  await requireSeller();
  const [order] = await query(
    `select o.id, o.status, o.subtotal, o.discount, o.total, o.coupon_code, o.created_at, c.name as customer, c.phone as customer_phone
     from orders o join customers c on c.id = o.customer_id where o.id = $1`, [id]);
  if (!order) throw new HttpError(404, "Not found");
  const items = await query("select i.product_id, p.name, i.quantity, i.unit_price from order_items i left join products p on p.id = i.product_id where i.order_id = $1", [id]);
  return Response.json({ order: { ...order, items } });
});

export const PATCH = route<Params>(async (req, { id }) => {
  const { shopId } = await requireSeller();
  const { status } = await body<{ status: string }>(req);
  if (!status || !STATUSES.includes(status)) throw new HttpError(400, "Unknown status");
  const [order] = await query("update orders set status = $3 where id = $1 and shop_id = $2 returning id, status", [toId(id), shopId, status]);
  if (!order) throw new HttpError(404, "Not found");
  return Response.json({ order });
});
