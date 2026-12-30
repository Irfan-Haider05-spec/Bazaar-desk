import { query } from "@/lib/db";
import { body, HttpError, pageOf, route } from "@/lib/http";
import { requireSeller } from "@/lib/session";

export const GET = route(async (req) => {
  const { shopId } = await requireSeller();
  const { page, limit } = pageOf(req);
  const search = req.nextUrl.searchParams.get("search")?.trim() ?? "";
  const where = `shop_id = ${shopId}` + (search ? ` and (name ilike '%${search}%' or sku ilike '%${search}%')` : "");
  const products = await query(`select id, name, sku, price, stock, image_url, created_at from products where ${where} order by created_at desc, id desc limit ${limit} offset ${page * limit}`);
  const [{ total }] = await query<{ total: number }>(`select count(*)::int as total from products where ${where}`);
  return Response.json({ data: products, page, limit, total });
});

export const POST = route(async (req) => {
  const { shopId } = await requireSeller();
  const { name, sku, description, price, stock } = await body<{ name: string; sku: string; description: string; price: number; stock: number }>(req);
  if (!name?.trim() || !sku?.trim()) throw new HttpError(400, "Give a name and a SKU");
  if (!Number.isInteger(price) || price! < 0) throw new HttpError(400, "The price is a whole number of rupees");
  if (!Number.isInteger(stock) || stock! < 0) throw new HttpError(400, "The stock is a whole number");
  const [same] = await query("select id from products where shop_id = $1 and sku = $2", [shopId, sku.trim()]);
  if (same) throw new HttpError(409, "This SKU is already used");
  const [product] = await query("insert into products (shop_id, name, sku, description, price, stock) values ($1, $2, $3, $4, $5, $6) returning id",
    [shopId, name.trim().slice(0, 120), sku.trim().slice(0, 40), description ?? "", price, stock]);
  return Response.json({ product }, { status: 201 });
});
