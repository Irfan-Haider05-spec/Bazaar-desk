import { query } from "@/lib/db";
import { body, HttpError, route, toId } from "@/lib/http";
import { requireSeller } from "@/lib/session";

type Params = { id: string };

export const GET = route<Params>(async (_req, { id }) => {
  const { shopId } = await requireSeller();
  const [product] = await query("select id, name, sku, description, image_url, price, stock, created_at from products where id = $1 and shop_id = $2", [toId(id), shopId]);
  if (!product) throw new HttpError(404, "Not found");
  return Response.json({ product });
});

export const PATCH = route<Params>(async (req, { id }) => {
  await requireSeller();
  const { name, description, price, stock } = await body<{ name: string; description: string; price: number; stock: number }>(req);
  if (price !== undefined && (!Number.isInteger(price) || price < 0)) throw new HttpError(400, "The price is a whole number of rupees");
  if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) throw new HttpError(400, "The stock is a whole number");
  const [product] = await query("update products set name = coalesce($2, name), description = coalesce($3, description), price = coalesce($4, price), stock = coalesce($5, stock) where id = $1 returning id, name, price, stock",
    [toId(id), name?.trim() || null, description ?? null, price ?? null, stock ?? null]);
  if (!product) throw new HttpError(404, "Not found");
  return Response.json({ product });
});

export const DELETE = route<Params>(async (_req, { id }) => {
  const { shopId } = await requireSeller();
  const [gone] = await query("delete from products where id = $1 and shop_id = $2 returning id", [toId(id), shopId]);
  if (!gone) throw new HttpError(404, "Not found");
  return Response.json({ ok: true });
});
