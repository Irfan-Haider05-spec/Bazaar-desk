import { query } from "@/lib/db";
import { body, HttpError, route } from "@/lib/http";
import { requireSeller } from "@/lib/session";

export const GET = route(async () => {
  const { shopId } = await requireSeller();
  const coupons = await query("select id, code, percent, expires_on::text as expires_on, active from coupons where shop_id = $1 order by code limit 100", [shopId]);
  return Response.json({ data: coupons });
});

export const POST = route(async (req) => {
  const { shopId } = await requireSeller();
  const { code, percent, expiresOn } = await body<{ code: string; percent: number; expiresOn: string }>(req);
  if (!code || !/^[A-Za-z0-9]{3,30}$/.test(code)) throw new HttpError(400, "A code has 3 to 30 letters and digits");
  if (!Number.isInteger(percent) || percent! < 1 || percent! > 100) throw new HttpError(400, "The discount is 1 to 100 percent");
  if (expiresOn && !/^\d{4}-\d{2}-\d{2}$/.test(expiresOn)) throw new HttpError(400, "Dates look like 2026-01-31");
  const [same] = await query("select id from coupons where shop_id = $1 and code = upper($2)", [shopId, code]);
  if (same) throw new HttpError(409, "This code exists already");
  const [coupon] = await query("insert into coupons (shop_id, code, percent, expires_on) values ($1, upper($2), $3, $4) returning id", [shopId, code, percent, expiresOn || null]);
  return Response.json({ coupon }, { status: 201 });
});
