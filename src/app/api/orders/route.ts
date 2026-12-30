import { query } from "@/lib/db";
import { body, HttpError, pageOf, route } from "@/lib/http";
import { createOrder, type OrderInput } from "@/lib/orders";
import { requireSeller } from "@/lib/session";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const GET = route(async (req) => {
  const { shopId } = await requireSeller();
  const { page, limit, offset } = pageOf(req), q = req.nextUrl.searchParams;
  const from = q.get("from"), to = q.get("to");
  if ((from && !DAY.test(from)) || (to && !DAY.test(to))) throw new HttpError(400, "Dates look like 2026-01-31");
  const filter = "shop_id = $1 and ($2::date is null or created_at >= $2::date) and ($3::date is null or created_at <= $3::date)";
  const orders = await query<{ id: number; customer_id: number }>(
    `select id, customer_id, status, total, created_at from orders where ${filter} order by created_at desc limit $4 offset $5`, [shopId, from, to, limit, offset]);
  const data = [];
  for (const o of orders) {
    const [customer] = await query<{ name: string }>("select name from customers where id = $1", [o.customer_id]);
    const [items] = await query<{ n: number }>("select coalesce(sum(quantity), 0)::int as n from order_items where order_id = $1", [o.id]);
    data.push({ ...o, customer: customer.name, items: items.n });
  }
  const [{ total }] = await query<{ total: number }>(`select count(*)::int as total from orders where ${filter}`, [shopId, from, to]);
  return Response.json({ data, page, limit, total });
});

export const POST = route(async (req) => {
  const { shopId } = await requireSeller();
  const input = await body<OrderInput>(req);
  if (!Number.isInteger(input.customerId)) throw new HttpError(400, "Choose a customer");
  if (!Array.isArray(input.items) || !input.items.length) throw new HttpError(400, "Add at least one product");
  if (input.items.some((i) => !Number.isInteger(i?.productId) || !Number.isInteger(i?.quantity))) throw new HttpError(400, "Quantities are whole numbers");
  return Response.json({ order: await createOrder(shopId, input as OrderInput) }, { status: 201 });
});
