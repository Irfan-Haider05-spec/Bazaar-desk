"use client";
import { useState } from "react";
import { Failed, Pager, Table } from "@/components/ui";
import { useApi } from "@/lib/client";

type Row = { id: number; name: string; email: string; role: string; shop: string | null };

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const { data, error } = useApi<{ data: Row[]; total: number; limit: number }>(`/api/admin/users?page=${page}`);
  return (
    <>
      <h1>Users</h1>
      <Failed message={error} />
      {data && (
        <>
          <Table head={["Name", "Email", "Role", "Shop"]} empty={!data.data.length}>
            {data.data.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.email}</td><td>{r.role}</td><td>{r.shop ?? "None"}</td></tr>)}
          </Table>
          <Pager page={page} limit={data.limit} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
