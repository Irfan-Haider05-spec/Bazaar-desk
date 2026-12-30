import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readToken } from "@/lib/token";

const APP_PAGES = /^\/(dashboard|products|orders|customers|coupons|settings|admin)(\/|$)/;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    const origin = req.headers.get("origin");
    const res = req.method === "OPTIONS" ? new NextResponse(null, { status: 204 }) : NextResponse.next();
    if (origin) {
      res.headers.set("access-control-allow-origin", origin);
      res.headers.set("access-control-allow-credentials", "true");
      res.headers.set("access-control-allow-methods", "GET, POST, PATCH, DELETE");
      res.headers.set("access-control-allow-headers", "content-type");
    }
    return res;
  }

  if (APP_PAGES.test(pathname)) {
    const session = await readToken(req.cookies.get(COOKIE)?.value);
    if (!session) {
      const url = new URL("/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (pathname.startsWith("/admin") && session.role !== "ADMIN") return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/|favicon.ico).*)"] };
