"use client";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Failed } from "@/components/ui";
import { send, useApi } from "@/lib/client";
import { rupees } from "@/lib/format";

interface Product { id: number; name: string; sku: string; description: string; price: number; stock: number; image_url: string | null }

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApi<{ product: Product }>(`/api/products/${id}`);
  const [failed, setFailed] = useState(""), [saved, setSaved] = useState("");

  const save = (url: string, method: string, read: (f: FormData) => unknown) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFailed("");
    setSaved("");
    try { await send(method, url, read(new FormData(e.currentTarget))); setSaved("Saved"); reload(); } catch (err) { setFailed((err as Error).message); }
  };

  if (error) return <Failed message={error} />;
  if (!data) return <p>Loading…</p>;
  const p = data.product;
  return (
    <>
      <h1>{p.name}</h1>
      <p>{p.sku}, {rupees(p.price)}, {p.stock} in stock</p>
      <section aria-label="Description" dangerouslySetInnerHTML={{ __html: p.description }} />
      <Failed message={failed} />
      {saved && <p role="status">{saved}</p>}
      <form className="card" onSubmit={save(`/api/products/${id}`, "PATCH", (f) => ({ name: f.get("name"), price: Number(f.get("price")), stock: Number(f.get("stock")) }))}>
        <label>Name<input name="name" defaultValue={p.name} required /></label>
        <label>Price in rupees<input name="price" type="number" min={0} defaultValue={p.price} required /></label>
        <label>In stock<input name="stock" type="number" min={0} defaultValue={p.stock} required /></label>
        <button>Save</button>
      </form>
      <form className="card" onSubmit={save(`/api/products/${id}/image`, "POST", (f) => ({ url: f.get("url") }))}>
        <label>Picture address<input name="url" type="url" placeholder="https://" required /></label>
        <button>Use this picture</button>
      </form>
    </>
  );
}
