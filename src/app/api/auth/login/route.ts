import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { body, HttpError, route } from "@/lib/http";
import { startSession } from "@/lib/session";
import type { Role } from "@/lib/roles";

export const POST = route(async (req) => {
  const { email, password } = await body<{ email: string; password: string }>(req);
  if (typeof email !== "string" || typeof password !== "string") throw new HttpError(400, "Give your email and password");
  const [user] = await query<{ id: number; shop_id: number | null; role: Role; name: string; password_hash: string }>(
    "select id, shop_id, role, name, password_hash from users where lower(email) = lower($1)", [email.trim()]);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw new HttpError(401, "Wrong email or password");
  await startSession({ userId: user.id, shopId: user.shop_id, role: user.role });
  return Response.json({ user: { id: user.id, name: user.name, role: user.role } });
});
