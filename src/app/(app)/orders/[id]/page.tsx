"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Failed, Table } from "@/components/ui";
import { send, useApi } from "@/lib/client";
import { day, rupees } from "@/lib/format";

interface Order { id: number; status: string; subtotal: number; discount: number; total: number; coupon_code: string | null; created_at: string; customer: string; customer_phone: string; items: Array<{ product_id: number; name: string | null; quantity: number; unit_price: number }> }

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApi<{ order: Order }>(`/api/orders/${id}`);
  const [failed, setFailed] = useState("");
  const change = async (status: string) => {
    setFailed("");
    try { await send("PATCH", `/api/orders/${id}`, { status }); reload(); } catch (e) { setFailed((e as Error).message); }
  };
  if (error) return <Failed message={error} />;
  if (!data) return <p>Loading…</p>;
  const o = data.order;
  return (
    <>
      <h1>Order #{o.id}</h1>
      <p>{o.customer} ({o.customer_phone}), {day(o.created_at)}, <b>{o.status}</b></p>
      <Failed message={failed} />
      <Table head={["Product", "Quantity", "Price"]}>
        {o.items.map((i) => <tr key={i.product_id}><td>{i.name ?? "Deleted product"}</td><td>{i.quantity}</td><td>{rupees(i.unit_price)}</td></tr>)}
      </Table>
      <p>Subtotal {rupees(o.subtotal)}{o.discount ? `, discount ${rupees(o.discount)} (${o.coupon_code})` : ""}, <b>total {rupees(o.total)}</b></p>
      <div className="row">
        {["PAID", "SHIPPED", "CANCELLED"].filter((s) => s !== o.status).map((s) => <button key={s} type="button" onClick={() => change(s)}>Mark as {s.toLowerCase()}</button>)}
      </div>
    </>
  );
}
