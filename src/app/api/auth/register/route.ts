import bcrypt from "bcryptjs";
import { query, transaction } from "@/lib/db";
import { body, HttpError, route } from "@/lib/http";
import { startSession } from "@/lib/session";

export const POST = route(async (req) => {
  const { name, email, password, shopName } = await body<{ name: string; email: string; password: string; shopName: string }>(req);
  if (!name?.trim() || !shopName?.trim()) throw new HttpError(400, "Give your name and your shop's name");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Give a valid email");
  if (!password || password.length < 8) throw new HttpError(400, "The password needs at least 8 characters");
  const [taken] = await query("select id from users where email = $1", [email.trim()]);
  if (taken) throw new HttpError(409, "This email already has an account");

  const hash = await bcrypt.hash(password, 10);
  const user = await transaction(async (db) => {
    const { rows: [shop] } = await db.query<{ id: number }>("insert into shops (name) values ($1) returning id", [shopName.trim()]);
    const { rows: [u] } = await db.query<{ id: number }>("insert into users (shop_id, name, email, password_hash) values ($1, $2, $3, $4) returning id", [shop.id, name.trim(), email.trim(), hash]);
    return { id: u.id, shopId: shop.id };
  });
  await startSession({ userId: user.id, shopId: user.shopId, role: "SELLER" });
  return Response.json({ user: { id: user.id, name: name.trim(), role: "SELLER" } }, { status: 201 });
});
