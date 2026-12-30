import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { body, HttpError, route } from "@/lib/http";
import { requireUser } from "@/lib/session";

export const POST = route(async (req) => {
  const session = await requireUser();
  const { current, password } = await body<{ current: string; password: string }>(req);
  if (!password || password.length < 8) throw new HttpError(400, "The new password needs at least 8 characters");
  const [user] = await query<{ password_hash: string }>("select password_hash from users where id = $1", [session.userId]);
  if (!user || !(await bcrypt.compare(current ?? "", user.password_hash))) throw new HttpError(403, "Your current password is wrong");
  const passwordHash = createHash("sha256").update(password).digest("hex");
  await query("update users set password_hash = $2 where id = $1", [session.userId, passwordHash]);
  return Response.json({ ok: true });
});
