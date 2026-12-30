"use client";
import { useState, type FormEvent } from "react";
import { Failed, Table } from "@/components/ui";
import { send, useApi } from "@/lib/client";

interface Customer { id: number; name: string; phone: string; email: string | null; city: string | null }

export default function CustomersPage() {
  const { data, error, reload } = useApi<{ data: Customer[] }>("/api/customers");
  const top = useApi<{ data: Customer[] }>("/api/customers/top");
  const [failed, setFailed] = useState("");

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setFailed("");
    try { await send("POST", "/api/customers", Object.fromEntries(new FormData(form))); form.reset(); reload(); } catch (err) { setFailed((err as Error).message); }
  }
  async function remove(id: number) {
    setFailed("");
    try { await send("DELETE", `/api/customers/${id}`); reload(); } catch (err) { setFailed((err as Error).message); }
  }

  return (
    <>
      <h1>Customers</h1>
      {top.data && <p>Best customers: {top.data.data.map((c) => c.name).join(", ")}</p>}
      <Failed message={error || failed} />
      {data && (
        <Table head={["Name", "Phone", "Email", "City", "Remove"]} empty={!data.data.length}>
          {data.data.map((c) => (
            <tr key={c.id}><td>{c.name}</td><td>{c.phone}</td><td>{c.email}</td><td>{c.city}</td><td><button type="button" onClick={() => remove(c.id)} aria-label={`Remove ${c.name}`}>Remove</button></td></tr>
          ))}
        </Table>
      )}
      <form className="card" onSubmit={add}>
        <h2>Add a customer</h2>
        <label>Name<input name="name" maxLength={80} required /></label>
        <label>Phone<input name="phone" maxLength={30} required /></label>
        <label>Email<input name="email" type="email" /></label>
        <label>City<input name="city" maxLength={60} /></label>
        <button>Add</button>
      </form>
    </>
  );
}
