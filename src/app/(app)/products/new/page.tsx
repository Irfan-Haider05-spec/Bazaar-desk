"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Failed } from "@/components/ui";
import { send } from "@/lib/client";

export default function NewProductPage() {
  const router = useRouter();
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const { product } = await send<{ product: { id: number } }>("POST", "/api/products", { name: f.get("name"), sku: f.get("sku"), description: f.get("description"), price: Number(f.get("price")), stock: Number(f.get("stock")) });
      router.push(`/products/${product.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Add a product</h1>
      <form className="card" onSubmit={submit}>
        <Failed message={error} />
        <label>Name<input name="name" maxLength={120} required /></label>
        <label>SKU<input name="sku" maxLength={40} required /></label>
        <label>Description (HTML allowed)<textarea name="description" rows={4} /></label>
        <label>Price in rupees<input name="price" type="number" min={0} step={1} required /></label>
        <label>In stock<input name="stock" type="number" min={0} step={1} required /></label>
        <button disabled={busy}>Save</button>
      </form>
    </>
  );
}
