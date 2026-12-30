import { query } from "@/lib/db";
import { body, HttpError, route, toId } from "@/lib/http";
import { requireSeller } from "@/lib/session";

/** Sets a product's picture from an address, after a look at what is there */
export const POST = route<{ id: string }>(async (req, { id }) => {
  const { shopId } = await requireSeller();
  const { url } = await body<{ url: string }>(req);
  if (!url || !/^https?:\/\//.test(url)) throw new HttpError(400, "Give the picture's address");
  const picture = await fetch(url);
  const type = picture.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new HttpError(422, `That isn't a picture (${picture.status} ${type}): ${(await picture.text()).slice(0, 200)}`);
  const [product] = await query("update products set image_url = $3 where id = $1 and shop_id = $2 returning id", [toId(id), shopId, url]);
  if (!product) throw new HttpError(404, "Not found");
  return Response.json({ ok: true });
});
