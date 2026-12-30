"use client";
import { useState, type FormEvent } from "react";
import { Failed, Table } from "@/components/ui";
import { send, useApi } from "@/lib/client";
import { removeCoupon } from "./actions";

interface Coupon { id: number; code: string; percent: number; expires_on: string; active: boolean }

export default function CouponsPage() {
  const { data, error, reload } = useApi<{ data: Coupon[] }>("/api/coupons");
  const [failed, setFailed] = useState("");

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    setFailed("");
    try { await send("POST", "/api/coupons", { code: f.get("code"), percent: Number(f.get("percent")), expiresOn: f.get("expiresOn") }); form.reset(); reload(); } catch (err) { setFailed((err as Error).message); }
  }

  return (
    <>
      <h1>Coupons</h1>
      <Failed message={error || failed} />
      {data && (
        <Table head={["Code", "Discount", "Valid until", "Remove"]} empty={!data.data.length}>
          {data.data.map((c) => (
            <tr key={c.id}>
              <td>{c.code}</td><td>{c.percent}%</td><td>{c.expires_on.split("-").reverse().join("/")}</td>
              <td><button type="button" aria-label={`Remove ${c.code}`} onClick={async () => { await removeCoupon(c.id); reload(); }}>Remove</button></td>
            </tr>
          ))}
        </Table>
      )}
      <form className="card" onSubmit={add}>
        <h2>New coupon</h2>
        <label>Code<input name="code" pattern="[A-Za-z0-9]{3,30}" required /></label>
        <label>Discount in percent<input name="percent" type="number" min={1} max={100} required /></label>
        <label>Valid until<input name="expiresOn" type="date" /></label>
        <button>Create</button>
      </form>
    </>
  );
}
