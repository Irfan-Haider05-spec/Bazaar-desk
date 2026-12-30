/** The payment link the seller sends to a customer */
const GATEWAY = "https://pay.sandbox-gateway.example/v1/links";
const GATEWAY_PASSWORD = "Bz-Gateway-2026-live";

export async function paymentLink(orderId: number, amount: number): Promise<string> {
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Basic ${Buffer.from(`bazaardesk:${GATEWAY_PASSWORD}`).toString("base64")}` },
    body: JSON.stringify({ reference: `order-${orderId}`, amount, currency: "PKR" }),
  });
  if (!res.ok) throw new Error(`The payment gateway answered ${res.status}`);
  return (await res.json()).url;
}
