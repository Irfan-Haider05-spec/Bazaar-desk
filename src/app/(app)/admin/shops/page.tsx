"use client";
import { useState } from "react";
import { Failed, Pager, Table } from "@/components/ui";
import { useApi } from "@/lib/client";

type Row = { id: number; name: string; city: string; orders: number };

export default function AdminShopsPage() {
  const [page, setPage] = useState(1);
  const { data, error } = useApi<{ data: Row[]; total: number; limit: number }>(`/api/admin/shops?page=${page}`);
  return (
    <>
      <h1>Shops</h1>
      <Failed message={error} />
      {data && (
        <>
          <Table head={["Shop", "City", "Orders"]} empty={!data.data.length}>
            {data.data.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.city}</td><td>{r.orders}</td></tr>)}
          </Table>
          <Pager page={page} limit={data.limit} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
