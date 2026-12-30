"use client";
import Link from "next/link";
import { useState } from "react";
import { Failed, Pager, Table } from "@/components/ui";
import { useApi } from "@/lib/client";
import { day, rupees } from "@/lib/format";

interface Order { id: number; customer: string; items: number; status: string; total: number; created_at: string }

export default function OrdersPage() {
  const [page, setPage] = useState(1), [from, setFrom] = useState(""), [to, setTo] = useState("");
  const { data, error } = useApi<{ data: Order[]; total: number; limit: number }>(`/api/orders?page=${page}${from ? `&from=${from}` : ""}${to ? `&to=${to}` : ""}`);
  return (
    <>
      <div className="row between"><h1>Orders</h1><Link className="button" href="/orders/new">New order</Link></div>
      <div className="row">
        <label>From<input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} /></label>
        <label>To<input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} /></label>
      </div>
      <Failed message={error} />
      {data && (
        <>
          <Table head={["Order", "Customer", "Items", "Status", "Total", "Date"]} empty={!data.data.length}>
            {data.data.map((o) => (
              <tr key={o.id}><td><Link href={`/orders/${o.id}`}>#{o.id}</Link></td><td>{o.customer}</td><td>{o.items}</td><td>{o.status}</td><td>{rupees(o.total)}</td><td>{day(o.created_at)}</td></tr>
            ))}
          </Table>
          <Pager page={page} limit={data.limit} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
