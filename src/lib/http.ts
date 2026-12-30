import { NextResponse, type NextRequest } from "next/server";

export class HttpError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

type Handler<P> = (req: NextRequest, params: P) => Promise<Response>;

/** Every API route goes through here: errors become JSON answers */
export function route<P = Record<string, never>>(handler: Handler<P>) {
  return async (req: NextRequest, ctx: { params: Promise<P> }) => {
    try {
      return await handler(req, await ctx.params);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      const error = e as Error;
      console.error(error);
      return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 });
    }
  };
}

export async function body<T>(req: NextRequest): Promise<Partial<T>> {
  try {
    const value = await req.json();
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch { /* answered below */ }
  throw new HttpError(400, "Send a JSON object");
}

export function toId(value: string): number {
  if (!/^\d{1,9}$/.test(value)) throw new HttpError(404, "Not found");
  return Number(value);
}

export const PAGE_SIZE = 10;
export function pageOf(req: NextRequest) {
  const page = Math.max(1, Number.parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10) || 1);
  return { page, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE };
}
