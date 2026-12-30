import { cookies } from "next/headers";
import { HttpError } from "./http";
import { COOKIE, readToken, signSession, type Session } from "./token";

export async function getSession(): Promise<Session | null> {
  return readToken((await cookies()).get(COOKIE)?.value);
}

export async function startSession(s: Session) {
  (await cookies()).set(COOKIE, await signSession(s), { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true", path: "/", maxAge: 7 * 24 * 3600 });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function requireUser(): Promise<Session> {
  const session = await getSession();
  if (!session) throw new HttpError(401, "Please sign in");
  return session;
}

/** A seller, with the shop everything is limited to */
export async function requireSeller(): Promise<Session & { shopId: number }> {
  const session = await requireUser();
  if (session.shopId === null) throw new HttpError(403, "This page is for sellers");
  return { ...session, shopId: session.shopId };
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireUser();
  if (session.role !== "ADMIN") throw new HttpError(403, "Admins only");
  return session;
}
