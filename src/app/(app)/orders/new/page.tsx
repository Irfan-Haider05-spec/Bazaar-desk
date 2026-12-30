"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Failed } from "@/components/ui";
import { send, useApi } from "@/lib/client";
import { rupees } from "@/lib/format";

export default function NewOrderPage() {
  const router = useRouter();
  const customers = useApi<{ data: Array<{ id: number; name: string }> }>("/api/customers");
  const products = useApi<{ data: Array<{ id: number; name: string; price: number; stock: number }> }>("/api/products");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), code = String(f.get("coupon") ?? "").trim();
    setError("");
    try {
      const { order } = await send<{ order: { id: number } }>("POST", "/api/orders", {
        customerId: Number(f.get("customer")), items: [{ productId: Number(f.get("product")), quantity: Number(f.get("quantity")) }], ...(code ? { couponCode: code } : {}),
      });
      router.push(`/orders/${order.id}`);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <h1>New order</h1>
      <form className="card" onSubmit={submit}>
        <Failed message={error || customers.error || products.error} />
        <label>Customer<select name="customer" required>{customers.data?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Product<select name="product" required>{products.data?.data.map((p) => <option key={p.id} value={p.id}>{p.name}, {rupees(p.price)} ({p.stock} left)</option>)}</select></label>
        <label>Quantity<input name="quantity" type="number" min={1} defaultValue={1} required /></label>
        <label>Coupon<input name="coupon" maxLength={30} /></label>
        <button>Place order</button>
      </form>
    </>
  );
}
