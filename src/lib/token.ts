import { jwtVerify, SignJWT } from "jose";
import type { Role } from "./roles";

export const COOKIE = "bd_session";
export interface Session { userId: number; shopId: number | null; role: Role }

const secret = new TextEncoder().encode(process.env.SESSION_SECRET ?? "bazaardesk-development-secret");

export const signSession = (s: Session) =>
  new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret);

export async function readToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return { userId: Number(payload.userId), shopId: payload.shopId as number | null, role: payload.role as Role };
  } catch {
    return null;
  }
}
