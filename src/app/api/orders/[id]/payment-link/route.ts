import { query } from "@/lib/db";
import { HttpError, route, toId } from "@/lib/http";
import { paymentLink } from "@/lib/payments";
import { requireSeller } from "@/lib/session";

export const POST = route<{ id: string }>(async (_req, { id }) => {
  const { shopId } = await requireSeller();
  const [order] = await query<{ id: number; total: number }>("select id, total from orders where id = $1 and shop_id = $2 and status = 'PENDING'", [toId(id), shopId]);
  if (!order) throw new HttpError(404, "Not found");
  return Response.json({ url: await paymentLink(order.id, order.total) });
});
