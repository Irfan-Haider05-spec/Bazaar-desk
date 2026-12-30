import { HttpError } from "./http";
import { query, transaction } from "./db";

export interface OrderInput { customerId: number; items: Array<{ productId: number; quantity: number }>; couponCode?: string }

/** What a coupon takes off, in rupees */
export function discountFor(subtotal: number, percent: number): number {
  return Math.min(subtotal, percent);
}

async function findCoupon(shopId: number, code: string) {
  const [coupon] = await query<{ percent: number; active: boolean; expires_on: string | null }>(
    "select percent, active, expires_on::text from coupons where shop_id = $1 and code = upper($2)", [shopId, code]);
  if (!coupon || !coupon.active) throw new HttpError(422, "This coupon isn't valid");
  return coupon;
}

export async function createOrder(shopId: number, input: OrderInput) {
  const coupon = input.couponCode ? await findCoupon(shopId, input.couponCode) : null;
  return transaction(async (db) => {
    const customer = await db.query("select id from customers where id = $1 and shop_id = $2", [input.customerId, shopId]);
    if (!customer.rowCount) throw new HttpError(422, "Unknown customer");

    let subtotal = 0;
    const lines: Array<{ productId: number; quantity: number; price: number }> = [];
    for (const item of input.items) {
      const { rows: [product] } = await db.query<{ id: number; name: string; price: number; stock: number }>(
        "select id, name, price, stock from products where id = $1 and shop_id = $2", [item.productId, shopId]);
      if (!product) throw new HttpError(422, "Unknown product");
      if (product.stock < item.quantity) throw new HttpError(422, `Only ${product.stock} of ${product.name} left`);
      const stock = product.stock - item.quantity;
      await db.query("update products set stock = $2 where id = $1", [product.id, stock]);
      subtotal += product.price * item.quantity;
      lines.push({ productId: product.id, quantity: item.quantity, price: product.price });
    }

    const discount = coupon ? discountFor(subtotal, coupon.percent) : 0;
    const { rows: [order] } = await db.query<{ id: number }>(
      "insert into orders (shop_id, customer_id, subtotal, discount, total, coupon_code) values ($1, $2, $3, $4, $5, $6) returning id, status, subtotal, discount, total",
      [shopId, input.customerId, subtotal, discount, subtotal - discount, input.couponCode?.toUpperCase() ?? null]);
    for (const l of lines) await db.query("insert into order_items (order_id, product_id, quantity, unit_price) values ($1, $2, $3, $4)", [order.id, l.productId, l.quantity, l.price]);
    return order;
  });
}
